/**
 * LangGraph Send API 예제
 * Python 노트북을 TypeScript로 변환
 * 
 * Python 원본:
 * - Send API를 사용한 동적 병렬 실행
 * - Map-Reduce 패턴 구현
 * - Orchestrator-Worker 패턴 구현
 * 
 * 13.8 Send API:
 * - 동적으로 노드에 메시지 전송
 * - 조건부 엣지에서 Send 객체 배열 반환
 * - 여러 노드를 병렬로 실행
 * - 작업 수가 미리 알려지지 않은 경우에 유용
 * 
 * 그래프 구조 (ASCII):
 * 
 *     ┌─────┐
 *     │START│
 *     └──┬──┘
 *        │
 *        ▼
 *  ┌─────────────┐
 *  │ orchestrator│ (작업 목록 생성)
 *  └──────┬──────┘
 *         │
 *         │ [assignWorkers]
 *         │ Send API로 각 작업을 worker에 전송
 *         │
 *    ┌────┴────┐
 *    │         │
 *    │  ┌──────┴──────┐
 *    │  │             │
 *    ▼  ▼             ▼
 * ┌────┐ ┌────┐ ┌────┐
 * │work│ │work│ │work│ (병렬 실행)
 * │er  │ │er  │ │er  │
 * │(1) │ │(2) │ │(3) │
 * └──┬─┘ └──┬─┘ └──┬─┘
 *    │      │      │
 *    └──────┴──────┘
 *         │
 *         ▼
 *   ┌──────────┐
 *   │aggregator│ (결과 집계)
 *   └────┬─────┘
 *        │
 *        ▼
 *     ┌────┐
 *     │END │
 *     └────┘
 * 
 * 동작:
 * 1. orchestrator가 작업 목록 생성 (예: ["task_1", "task_2", "task_3"])
 * 2. assignWorkers가 각 작업을 Send("worker", { tasks: [task] })로 전송
 * 3. 모든 worker가 병렬로 실행 (동시에 처리)
 * 4. 각 worker가 results 배열에 결과 추가 (reducer로 병합)
 * 5. aggregator가 모든 결과를 finalResult로 집계
 */

import { StateGraph, START, END, Annotation, Send } from "@langchain/langgraph";

/**
 * State 타입 정의
 * tasks: 처리할 작업 목록
 * results: 각 worker가 생성한 결과 목록
 * finalResult: 최종 집계 결과
 */
export interface State {
    tasks: string[];
    results: string[];
    finalResult: string;
}

/**
 * State Annotation 정의
 * results는 reducer를 사용하여 배열 병합
 */
export const StateAnnotation = Annotation.Root({
    tasks: Annotation<string[]>,
    results: Annotation<string[]>({
        reducer: (x: string[], y: string[]) => x.concat(y), // 배열 병합
        default: () => [], // 기본값: 빈 배열
    }),
    finalResult: Annotation<string>,
});

/**
 * Orchestrator 노드
 * 작업 목록을 생성
 */
function orchestrator(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("orchestrator ->", state);

    // 작업 목록 생성 (예제: 간단한 문자열 배열)
    const tasks = state.tasks.length > 0
        ? state.tasks
        : ["task_1", "task_2", "task_3"]; // 기본 작업 목록

    console.log("orchestrator - 생성된 작업:", tasks);

    return {
        tasks,
    };
}

/**
 * Worker 노드
 * 각 작업을 처리하고 결과를 반환
 */
function worker(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("worker ->", state);

    // 현재 처리할 작업 찾기 (tasks 배열의 첫 번째 요소)
    const task = state.tasks[0] || "unknown_task";

    // 작업 처리 시뮬레이션
    const result = `[처리됨] ${task}`;
    console.log(`worker - 작업 처리: ${task} -> ${result}`);

    // results 배열에 추가 (reducer가 병합함)
    return {
        results: [result],
    };
}

/**
 * Aggregator 노드
 * 모든 worker의 결과를 집계
 */
function aggregator(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("aggregator ->", state);

    // 모든 결과를 하나의 문자열로 결합
    const finalResult = state.results.join("\n");
    console.log("aggregator - 최종 결과:", finalResult);

    return {
        finalResult,
    };
}

/**
 * Worker 할당 함수
 * Send API를 사용하여 각 작업을 worker 노드로 전송
 * 
 * @param state 현재 그래프 상태
 * @returns Send 객체 배열 (각 작업마다 하나씩)
 */
function assignWorkers(state: typeof StateAnnotation.State): Send[] {
    console.log("assignWorkers 호출 - tasks:", state.tasks);

    // 각 작업에 대해 Send 객체 생성
    // 이렇게 하면 모든 worker가 병렬로 실행됨
    return state.tasks.map((task) => {
        console.log(`assignWorkers - 작업 할당: ${task}`);
        return new Send("worker", { tasks: [task] });
    });
}

/**
 * 그래프 생성 및 컴파일
 * Send API를 사용하여 동적 병렬 실행 구현
 */
export function createSendApiGraph() {
    const graphBuilder = new StateGraph(StateAnnotation)
        .addNode("orchestrator", orchestrator)
        .addNode("worker", worker)
        .addNode("aggregator", aggregator)
        // START에서 orchestrator로 고정 엣지
        .addEdge(START, "orchestrator")
        // orchestrator에서 조건부 엣지 추가
        // assignWorkers가 Send 객체 배열을 반환하여 병렬 실행
        .addConditionalEdges(
            "orchestrator",
            assignWorkers,
            ["worker"] // worker 노드로 라우팅
        )
        // 모든 worker가 완료되면 aggregator로 이동
        // 주의: Send API를 사용하면 모든 worker가 완료될 때까지 대기
        .addEdge("worker", "aggregator")
        // aggregator에서 END로 이동
        .addEdge("aggregator", END)
        .compile();

    return graphBuilder;
}

/**
 * 그래프 실행 함수
 * 
 * 입력: State 형태의 객체 (tasks 필드 포함)
 * 출력: State 형태의 객체 (results, finalResult 필드 포함)
 * 
 * Python 원본:
 * graph.invoke({"tasks": ["task_1", "task_2", "task_3"]})
 * 
 * 동작:
 * 1. orchestrator가 작업 목록 생성
 * 2. assignWorkers가 각 작업을 Send로 worker에 전송
 * 3. 모든 worker가 병렬로 실행
 * 4. aggregator가 결과를 집계
 */
export async function runSendApiGraph(initialState: { tasks?: string[] }): Promise<State> {
    const graph = createSendApiGraph();
    const result = await graph.invoke(initialState);
    return result;
}

