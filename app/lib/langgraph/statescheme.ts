/**
 * LangGraph State Schema 예제
 * Python 노트북을 TypeScript로 변환
 * 
 * Python 원본:
 * - PrivateState, InputState, OutputState, MegaPrivate 정의
 * - input_schema와 output_schema를 사용한 StateGraph
 * - 여러 노드가 다른 타입의 상태를 받고 반환
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

/**
 * PrivateState - 그래프 내부에서 사용하는 상태
 */
export interface PrivateState {
    a: number;
    b: number;
}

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
 * MegaPrivate - 추가 내부 상태
 */
export interface MegaPrivate {
    secret: boolean;
}

/**
 * State Annotation 정의
 * LangGraph.js에서는 Annotation을 사용하여 상태를 정의
 */
export const PrivateStateAnnotation = Annotation.Root({
    a: Annotation<number>,
    b: Annotation<number>,
});

export const InputStateAnnotation = Annotation.Root({
    hello: Annotation<string>,
});

export const OutputStateAnnotation = Annotation.Root({
    bye: Annotation<string>,
});

export const MegaPrivateAnnotation = Annotation.Root({
    secret: Annotation<boolean>,
});

/**
 * 원본 노드 함수들 (타입 정의용)
 * Python 원본의 타입 시그니처를 보존
 * 
 * 실제 사용은 통합 상태를 사용하는 Wrapper 함수들입니다.
 */
export function nodeOne(state: typeof InputStateAnnotation.State): typeof InputStateAnnotation.State {
    console.log("node_one ->", state);
    return { hello: "world" };
}

export function nodeTwo(state: typeof PrivateStateAnnotation.State): Partial<typeof PrivateStateAnnotation.State> {
    console.log("node_two ->", state);
    return {
        a: 1,
    };
}

export function nodeThree(state: typeof PrivateStateAnnotation.State): Partial<typeof PrivateStateAnnotation.State> {
    console.log("node_three ->", state);
    return { b: 1 };
}

export function nodeFour(state: typeof PrivateStateAnnotation.State): typeof OutputStateAnnotation.State {
    console.log("node_four ->", state);
    return {
        bye: "world",
    };
}

export function nodeFive(state: typeof OutputStateAnnotation.State): typeof MegaPrivateAnnotation.State {
    console.log("node_five ->", state);
    return { secret: true };
}

export function nodeSix(state: typeof MegaPrivateAnnotation.State): void {
    console.log("node_six ->", state);
    // return 없음 - 상태 변경 없음
}

/**
 * 통합 상태 타입 정의
 * LangGraph.js에서는 단일 StateAnnotation을 사용하므로
 * 모든 필드를 포함하는 통합 상태를 정의
 */
export interface UnifiedState {
    // InputState
    hello?: string;
    // PrivateState
    a?: number;
    b?: number;
    // OutputState
    bye?: string;
    // MegaPrivate
    secret?: boolean;
}

export const UnifiedStateAnnotation = Annotation.Root({
    // InputState
    hello: Annotation<string>,
    // PrivateState
    a: Annotation<number>,
    b: Annotation<number>,
    // OutputState
    bye: Annotation<string>,
    // MegaPrivate
    secret: Annotation<boolean>,
});

/**
 * 노드 함수들 (통합 상태 사용)
 * LangGraph.js는 상태 병합을 사용하므로, 변경할 필드만 return하면 됩니다.
 */
function nodeOneWrapper(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_one ->", state);
    return { hello: "world" };
}

function nodeTwoWrapper(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_two ->", state);
    return {
        a: 1,
    };
}

function nodeThreeWrapper(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_three ->", state);
    return { b: 1 };
}

function nodeFourWrapper(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_four ->", state);
    return {
        bye: "world",
    };
}

function nodeFiveWrapper(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_five ->", state);
    return { secret: true };
}

function nodeSixWrapper(state: typeof UnifiedStateAnnotation.State): Partial<typeof UnifiedStateAnnotation.State> {
    console.log("node_six ->", state);
    // return 없음 - 상태 변경 없음
    return {};
}

/**
 * 그래프 생성 및 컴파일
 * 
 * 주의: LangGraph.js에서는 Python과 달리 input_schema와 output_schema를
 * 직접 지원하지 않습니다. 대신 통합 상태를 사용하고, 최종 출력에서 필터링합니다.
 */
export function createStateSchemaGraph() {
    const graphBuilder = new StateGraph(UnifiedStateAnnotation)
        .addNode("node_one", nodeOneWrapper)
        .addNode("node_two", nodeTwoWrapper)
        .addNode("node_three", nodeThreeWrapper)
        .addNode("node_four", nodeFourWrapper)
        .addNode("node_five", nodeFiveWrapper)
        .addNode("node_six", nodeSixWrapper)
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

