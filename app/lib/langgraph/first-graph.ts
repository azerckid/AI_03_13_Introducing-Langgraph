/**
 * 첫 번째 LangGraph 예제
 * Python 코드를 TypeScript로 변환
 * 
 * Python 원본:
 * - StateGraph, START, END import
 * - State(TypedDict) with hello: str
 * - node_one, node_two, node_three 함수
 * - START -> node_one -> node_two -> node_three -> END
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

/**
 * State 타입 정의
 * Python의 TypedDict와 동일한 역할
 */
export interface State {
  hello: string;
}

/**
 * State Annotation 정의
 * LangGraph.js에서 상태를 정의하는 방법
 */
export const StateAnnotation = Annotation.Root({
  hello: Annotation<string>,
});

/**
 * 노드 함수들
 * Python의 node_one, node_two, node_three와 동일
 */
export function nodeOne(state: typeof StateAnnotation.State) {
  console.log("node_one");
  return state; // 상태를 그대로 반환 (변경 없음)
}

export function nodeTwo(state: typeof StateAnnotation.State) {
  console.log("node_two");
  return state;
}

export function nodeThree(state: typeof StateAnnotation.State) {
  console.log("node_three");
  return state;
}

/**
 * 그래프 생성 및 컴파일
 * Python의 graph_builder와 동일한 역할
 */
export function createFirstGraph() {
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
 * 서버에서 호출할 수 있도록 export
 */
export async function runFirstGraph(initialState: { hello: string }) {
  const graph = createFirstGraph();
  const result = await graph.invoke(initialState);
  return result;
}

