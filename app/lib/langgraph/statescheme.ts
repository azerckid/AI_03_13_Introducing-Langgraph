/**
 * LangGraph State Schema 예제
 * Python 노트북을 TypeScript로 변환
 * 
 * Python 원본:
 * - InputState, OutputState 정의
 * - input_schema와 output_schema를 사용한 StateGraph
 * - 여러 노드가 다른 타입의 상태를 받고 반환
 * 
 * 주의: LangGraph.js에서는 Python과 달리 input_schema와 output_schema를
 * 직접 지원하지 않으므로, 통합 상태를 사용하고 최종 출력에서 필터링합니다.
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

/**
 * InputState - 그래프 입력 스키마
 */
export interface InputState {
    hello: string;
}

/**
 * OutputState - 그래프 출력 스키마
 */
export interface OutputState {
    bye: string;
}

/**
 * 통합 상태 타입 정의
 * LangGraph.js에서는 단일 StateAnnotation을 사용하므로
 * 모든 필드를 포함하는 통합 상태를 정의
 */
export interface UnifiedState {
    // InputState
    hello?: string;
    // PrivateState (내부 상태)
    a?: number;
    b?: number;
    // OutputState
    bye?: string;
    // MegaPrivate (추가 내부 상태)
    secret?: boolean;
}

export const UnifiedStateAnnotation = Annotation.Root({
    // InputState
    hello: Annotation<string>,
    // PrivateState (내부 상태)
    a: Annotation<number>,
    b: Annotation<number>,
    // OutputState
    bye: Annotation<string>,
    // MegaPrivate (추가 내부 상태)
    secret: Annotation<boolean>,
});

/**
 * 노드 함수들
 * LangGraph.js는 상태 병합을 사용하므로, 변경할 필드만 return하면 됩니다.
 */
function nodeOne(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_one ->", state);
    return { hello: "world" };
}

function nodeTwo(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_two ->", state);
    return {
        a: 1,
    };
}

function nodeThree(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_three ->", state);
    return { b: 1 };
}

function nodeFour(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_four ->", state);
    return {
        bye: "world",
    };
}

function nodeFive(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_five ->", state);
    return { secret: true };
}

function nodeSix(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_six ->", state);
    // return 없음 - 상태 변경 없음
    return {};
}

/**
 * 그래프 생성 및 컴파일
 */
export function createStateSchemaGraph() {
    const graphBuilder = new StateGraph(UnifiedStateAnnotation)
        .addNode("node_one", nodeOne)
        .addNode("node_two", nodeTwo)
        .addNode("node_three", nodeThree)
        .addNode("node_four", nodeFour)
        .addNode("node_five", nodeFive)
        .addNode("node_six", nodeSix)
        .addEdge(START, "node_one")
        .addEdge("node_one", "node_two")
        .addEdge("node_two", "node_three")
        .addEdge("node_three", "node_four")
        .addEdge("node_four", "node_five")
        .addEdge("node_five", "node_six")
        .addEdge("node_six", END)
        .compile();

    return graphBuilder;
}

/**
 * 그래프 실행 함수
 * 
 * 입력: InputState 형태의 객체
 * 출력: OutputState 형태의 객체만 반환 (필터링)
 * 
 * Python 원본:
 * graph.invoke({"hello": "world"})
 * 출력: {'bye': 'world'}
 */
export async function runStateSchemaGraph(initialState: InputState): Promise<OutputState> {
    const graph = createStateSchemaGraph();

    // 입력 상태를 통합 상태로 변환
    const unifiedState: Partial<UnifiedState> = {
        hello: initialState.hello,
    };

    const result = await graph.invoke(unifiedState);

    // OutputState만 반환 (output_schema 필터링)
    // Python의 output_schema와 동일한 동작
    return {
        bye: result.bye || "",
    };
}

