/**
 * LangGraph Reducer Functions 예제
 * Python 노트북을 TypeScript로 변환
 * 
 * Python 원본:
 * - State에 messages 필드 추가 (Annotated[list[str], operator.add])
 * - Reducer Functions를 사용한 리스트 병합
 * - update_function 커스텀 reducer 정의
 * 
 * 13.5 Reducer Functions:
 * - 리스트 타입 필드에 reducer 함수 적용
 * - 노드에서 반환한 리스트가 기존 리스트와 병합됨
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

/**
 * State 타입 정의
 * messages 필드는 리스트 타입
 */
export interface State {
    messages: string[];
}

/**
 * State Annotation 정의
 * LangGraph.js에서 reducer 함수를 사용하여 배열 병합
 * 
 * Python의 Annotated[list[str], operator.add]와 동일한 기능
 * reducer: (기존값, 새로운값) => 병합된값
 */
export const StateAnnotation = Annotation.Root({
    // messages 필드에 reducer 함수 적용
    // reducer 함수는 기존 배열과 새로운 배열을 병합
    messages: Annotation<string[]>({
        reducer: (x: string[], y: string[]) => x.concat(y), // 배열 병합
        default: () => [], // 기본값: 빈 배열
    }),
});

/**
 * 노드 함수들
 * 각 노드가 messages 리스트에 항목을 추가
 */
function nodeOne(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_one ->", state);
    // messages에 새 항목 추가
    // reducer 함수가 기존 messages와 병합함
    return {
        messages: ["Hello!"],
    };
}

function nodeTwo(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_two ->", state);
    // messages에 또 다른 항목 추가
    // reducer 함수가 기존 messages와 병합함
    return {
        messages: ["Hello, nice to meet you!"],
    };
}

function nodeThree(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_three ->", state);
    // 빈 객체 반환 - 상태 변경 없음
    return {};
}

/**
 * 그래프 생성 및 컴파일
 */
export function createReducerGraph() {
    const graphBuilder = new StateGraph(StateAnnotation)
        .addNode("node_one", nodeOne)
        .addNode("node_two", nodeTwo)
        .addNode("node_three", nodeThree)
        .addEdge(START, "node_one")
        .addEdge("node_one", "node_two")
        .addEdge("node_two", "node_three")
        .addEdge("node_three", END)
        .compile();

    return graphBuilder;
}

/**
 * 그래프 실행 함수
 * 
 * 입력: State 형태의 객체 (messages: string[])
 * 출력: State 형태의 객체 (병합된 messages)
 * 
 * Python 원본:
 * graph.invoke({"messages": ["Hello!"]})
 * 출력: {'messages': ['Hello!', 'Hello, nice to meet you!']}
 */
export async function runReducerGraph(initialState: State): Promise<State> {
    const graph = createReducerGraph();
    const result = await graph.invoke(initialState);
    return result;
}

