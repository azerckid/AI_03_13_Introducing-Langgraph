/**
 * LangGraph Command 예제
 * Python 노트북을 TypeScript로 변환
 * 
 * Python 원본:
 * - Command를 사용한 Human-in-the-Loop 패턴
 * - interrupt()로 실행 일시 중지
 * - Command로 재개
 * 
 * 13.9 Command:
 * - 실행 중 사용자 입력 받기
 * - interrupt()로 일시 중지
 * - Command({ resume: value })로 재개
 * - Human-in-the-Loop 워크플로우 구현
 * 
 * 그래프 구조 (ASCII):
 * 
 *     ┌─────┐
 *     │START│
 *     └──┬──┘
 *        │
 *        ▼
 *  ┌──────────┐
 *  │processNode│ (처리)
 *  └────┬─────┘
 *       │
 *       ▼
 *  ┌──────────┐
 *  │humanNode │ (interrupt - 일시 중지)
 *  │          │ ← Command({ resume: value })로 재개
 *  └────┬─────┘
 *       │
 *       ▼
 *  ┌──────────┐
 *  │finalNode │ (최종 처리)
 *  └────┬─────┘
 *       │
 *       ▼
 *     ┌────┐
 *     │END │
 *     └────┘
 * 
 * 동작:
 * 1. processNode가 초기 처리
 * 2. humanNode에서 interrupt() 호출하여 일시 중지
 * 3. 사용자가 Command({ resume: value })로 재개
 * 4. finalNode가 최종 처리
 */

import { StateGraph, START, END, Annotation, interrupt, Command, MemorySaver } from "@langchain/langgraph";

/**
 * State 타입 정의
 * text: 처리할 텍스트
 * approved: 사용자 승인 여부
 * finalResult: 최종 결과
 */
export interface State {
    text: string;
    approved: boolean;
    finalResult: string;
}

/**
 * State Annotation 정의
 */
export const StateAnnotation = Annotation.Root({
    text: Annotation<string>,
    approved: Annotation<boolean>,
    finalResult: Annotation<string>,
});

/**
 * Process 노드
 * 초기 텍스트 처리
 */
function processNode(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("processNode ->", state);

    const processedText = `[처리됨] ${state.text}`;
    console.log("processNode - 처리된 텍스트:", processedText);

    return {
        text: processedText,
    };
}

/**
 * Human 노드
 * interrupt()를 사용하여 사용자 입력 대기
 */
function humanNode(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("humanNode ->", state);

    // interrupt()로 실행 일시 중지
    // 사용자가 Command({ resume: value })로 재개할 때까지 대기
    const userInput = interrupt({
        question: "이 텍스트를 승인하시겠습니까?",
        text: state.text,
        options: ["승인", "거부"],
    });

    console.log("humanNode - 사용자 입력:", userInput);

    // 사용자 입력에 따라 approved 설정
    const approved = userInput === "승인" || userInput === true || userInput === "yes";

    return {
        approved,
    };
}

/**
 * Final 노드
 * 최종 결과 생성
 */
function finalNode(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("finalNode ->", state);

    if (state.approved) {
        const finalResult = `승인됨: ${state.text}`;
        console.log("finalNode - 최종 결과:", finalResult);
        return {
            finalResult,
        };
    } else {
        const finalResult = `거부됨: ${state.text}`;
        console.log("finalNode - 최종 결과:", finalResult);
        return {
            finalResult,
        };
    }
}

// 공유 checkpointer (모든 그래프 인스턴스가 같은 checkpointer 사용)
const sharedCheckpointer = new MemorySaver();

/**
 * 그래프 생성 및 컴파일
 * Command와 interrupt를 사용한 Human-in-the-Loop 구현
 * 
 * 주의: interrupt()를 사용하려면 checkpointer가 필요합니다.
 * 같은 checkpointer를 사용하여 상태를 공유합니다.
 */
export function createCommandGraph() {
    const graphBuilder = new StateGraph(StateAnnotation)
        .addNode("process", processNode)
        .addNode("human", humanNode)
        .addNode("final", finalNode)
        // START에서 process로 이동
        .addEdge(START, "process")
        // process에서 human으로 이동
        .addEdge("process", "human")
        // human에서 final로 이동
        .addEdge("human", "final")
        // final에서 END로 이동
        .addEdge("final", END)
        .compile({
            checkpointer: sharedCheckpointer, // 공유 checkpointer 사용
        });

    return graphBuilder;
}

/**
 * 그래프 실행 함수 (stream 사용)
 * 
 * 입력: State 형태의 객체 (text 필드 포함)
 * 출력: interrupt 발생 여부와 상태 정보
 * 
 * 동작:
 * 1. processNode가 텍스트 처리
 * 2. humanNode에서 interrupt()로 일시 중지
 * 3. stream()을 사용하여 interrupt 감지
 * 4. interrupt 정보 반환
 */
export async function runCommandGraph(initialState: { text: string }): Promise<{
    interrupted: boolean;
    state?: State;
    interruptData?: any;
    threadId: string;
}> {
    const graph = createCommandGraph();
    const threadId = `command-thread-${Date.now()}`; // 고유한 thread_id 생성
    const config = {
        configurable: {
            thread_id: threadId,
        },
        streamMode: "values" as const, // 값만 받기
    };

    try {
        // stream()을 사용하여 interrupt 감지
        const stream = await graph.stream(initialState, config);
        let lastState: any = null;

        // stream을 모두 소비 (interrupt 발생 시 자동으로 중단됨)
        for await (const chunk of stream) {
            console.log("Stream chunk:", chunk);
            // chunk는 노드 이름을 키로 하는 객체일 수 있음
            if (chunk && typeof chunk === 'object') {
                // 마지막 상태 저장
                const nodeNames = Object.keys(chunk);
                if (nodeNames.length > 0) {
                    const lastNodeName = nodeNames[nodeNames.length - 1];
                    lastState = (chunk as Record<string, unknown>)[lastNodeName];
                } else {
                    lastState = chunk;
                }
            }
        }

        // stream이 끝난 후 상태 확인
        const state = await graph.getState(config);
        console.log("Graph state after stream:", state);

        // interrupt 발생 여부 확인 (state.next에 interrupt 정보가 있음)
        if (state.next && state.next.length > 0) {
            // interrupt 발생
            const interruptInfo = state.next[0];
            return {
                interrupted: true,
                state: state.values as State,
                interruptData: {
                    question: "이 텍스트를 승인하시겠습니까?",
                    text: state.values?.text || initialState.text,
                    options: ["승인", "거부"],
                },
                threadId,
            };
        } else {
            // 정상 완료
            return {
                interrupted: false,
                state: (lastState || state.values) as State,
                threadId,
            };
        }
    } catch (error) {
        console.error("Error in runCommandGraph:", error);
        // 에러 발생 시에도 상태 확인
        try {
            const state = await graph.getState(config);
            if (state.next && state.next.length > 0) {
                // interrupt 발생
                return {
                    interrupted: true,
                    state: state.values as State,
                    interruptData: {
                        question: "이 텍스트를 승인하시겠습니까?",
                        text: state.values?.text || initialState.text,
                        options: ["승인", "거부"],
                    },
                    threadId,
                };
            }
        } catch (stateError) {
            console.error("Error getting state:", stateError);
        }
        throw error;
    }
}

/**
 * Command로 그래프 재개
 * 
 * @param resumeValue 사용자가 제공한 재개 값
 * @param threadId thread_id (상태 유지를 위해 필요)
 * @returns 최종 상태
 */
export async function resumeCommandGraph(
    resumeValue: string | boolean,
    threadId?: string
): Promise<State> {
    if (!threadId) {
        throw new Error("threadId is required for resume");
    }

    const graph = createCommandGraph();
    const config = {
        configurable: {
            thread_id: threadId,
        },
        streamMode: "updates" as const, // updates 모드로 변경하여 노드별 업데이트 확인
    };

    console.log("resumeCommandGraph - resumeValue:", resumeValue, "threadId:", threadId);

    // 재개 전 상태 확인
    const beforeState = await graph.getState(config);
    console.log("Before resume state:", beforeState);
    console.log("Before resume values:", beforeState.values);

    try {
        // Command로 재개 (stream 사용)
        const stream = await graph.stream(
            new Command({ resume: resumeValue }),
            config
        );

        let lastState: any = null;

        // stream을 모두 소비
        for await (const chunk of stream) {
            console.log("Resume stream chunk:", JSON.stringify(chunk, null, 2));
            if (chunk && typeof chunk === 'object') {
                const nodeNames = Object.keys(chunk);
                if (nodeNames.length > 0) {
                    // 각 노드의 상태 저장
                    for (const nodeName of nodeNames) {
                        const nodeChunk = (chunk as Record<string, unknown>)[nodeName];
                        if (nodeChunk) {
                            lastState = nodeChunk;
                            console.log(`Resume chunk from ${nodeName}:`, JSON.stringify(lastState, null, 2));
                        }
                    }
                } else {
                    lastState = chunk;
                }
            }
        }

        // 최종 상태 확인
        const afterState = await graph.getState(config);
        console.log("After resume state:", afterState);
        console.log("After resume values:", afterState.values);

        // 최종 상태 반환 (afterState.values를 사용하여 모든 필드 포함)
        // lastState는 마지막 노드의 업데이트만 포함하므로, 전체 상태를 위해 afterState.values 사용
        const finalState = afterState.values as State;
        console.log("Final state to return:", finalState);

        return finalState;
    } catch (error) {
        console.error("Error in resumeCommandGraph:", error);
        // 에러 발생 시에도 상태 확인
        try {
            const state = await graph.getState(config);
            console.log("Error state:", state);
            return state.values as State;
        } catch (stateError) {
            console.error("Error getting state:", stateError);
            throw error;
        }
    }
}

/**
 * 그래프 상태 조회
 * interrupt 상태를 확인하기 위해 사용
 * 
 * @param threadId thread_id (상태 유지를 위해 필요)
 */
export async function getCommandGraphState(threadId?: string) {
    const graph = createCommandGraph();
    const config = {
        configurable: {
            thread_id: threadId || "command-thread-1",
        },
    };

    const state = await graph.getState(config);
    return state;
}

