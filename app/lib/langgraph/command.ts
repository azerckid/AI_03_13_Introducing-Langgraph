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
    approved: Annotation<boolean>({
        default: () => false,
    }),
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

/**
 * 그래프 생성 및 컴파일
 * Command와 interrupt를 사용한 Human-in-the-Loop 구현
 * 
 * 주의: interrupt()를 사용하려면 checkpointer가 필요합니다.
 */
export function createCommandGraph() {
    const checkpointer = new MemorySaver();
    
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
            checkpointer, // interrupt()를 사용하려면 checkpointer 필요
        });

    return graphBuilder;
}

/**
 * 그래프 실행 함수
 * 
 * 입력: State 형태의 객체 (text 필드 포함)
 * 출력: State 형태의 객체 (approved, finalResult 필드 포함)
 * 
 * Python 원본:
 * graph.invoke({"text": "Hello"})
 * 
 * 동작:
 * 1. processNode가 텍스트 처리
 * 2. humanNode에서 interrupt()로 일시 중지
 * 3. 사용자가 Command({ resume: "승인" })로 재개
 * 4. finalNode가 최종 결과 생성
 * 
 * 주의: 이 함수는 interrupt()가 발생하면 중단됩니다.
 * 실제로는 stream()을 사용하여 interrupt를 처리하고,
 * Command로 재개해야 합니다.
 */
export async function runCommandGraph(initialState: { text: string }): Promise<State> {
    const graph = createCommandGraph();
    const config = {
        configurable: {
            thread_id: "command-thread-1",
        },
    };
    
    // 첫 실행 (interrupt까지)
    const result = await graph.invoke(initialState, config);
    return result;
}

/**
 * Command로 그래프 재개
 * 
 * @param resumeValue 사용자가 제공한 재개 값
 * @returns 최종 상태
 */
export async function resumeCommandGraph(resumeValue: string | boolean): Promise<State> {
    const graph = createCommandGraph();
    const config = {
        configurable: {
            thread_id: "command-thread-1",
        },
    };
    
    // Command로 재개
    const result = await graph.invoke(
        new Command({ resume: resumeValue }),
        config
    );
    
    return result;
}

/**
 * 그래프 상태 조회
 * interrupt 상태를 확인하기 위해 사용
 */
export async function getCommandGraphState() {
    const graph = createCommandGraph();
    const config = {
        configurable: {
            thread_id: "command-thread-1",
        },
    };
    
    const state = await graph.getState(config);
    return state;
}

