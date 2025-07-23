/**
 * 첫 번째 LangGraph 예제
 * Python 코드를 TypeScript로 변환
 * 
 * Python 원본:
 * - StateGraph, START, END import
 * - State(TypedDict) with hello: str
 * - node_one, node_two, node_three 함수
 * - START -> node_one -> node_two -> node_three -> END
 * 
 * 13.2 Graph State 업데이트:
 * - 각 노드가 상태를 수정하여 전달
 * - 상태가 그래프를 통해 변경되는 과정 시연
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

/**
 * State 타입 정의
 * Python의 TypedDict와 동일한 역할
 */
export interface State {
  hello: string;
  isProcessed: boolean; // boolean 필드 추가
}

/**
 * State Annotation 정의
 * LangGraph.js에서 상태를 정의하는 방법
 */
export const StateAnnotation = Annotation.Root({
  hello: Annotation<string>,
  isProcessed: Annotation<boolean>, // boolean 필드 추가
});

/**
 * 노드 함수들
 * Graph State: 각 노드가 상태를 수정하여 다음 노드로 전달
 */
export function nodeOne(state: typeof StateAnnotation.State) {
  console.log("node_one - 입력:", state.hello, "isProcessed:", state.isProcessed);
  // 상태 수정: " [node_one 처리됨]" 추가 및 isProcessed를 true로 변경
  const updatedHello = `${state.hello} [node_one 처리됨]`;
  console.log("node_one - 출력:", updatedHello, "isProcessed: true");
  return {
    hello: updatedHello,
    isProcessed: true // boolean 필드 수정
  };
}

export function nodeTwo(state: typeof StateAnnotation.State) {
  console.log("node_two - 입력:", state.hello, "isProcessed:", state.isProcessed);
  // 상태 수정: " [node_two 처리됨]" 추가
  const updatedHello = `${state.hello} [node_two 처리됨]`;
  console.log("node_two - 출력:", updatedHello, "isProcessed:", state.isProcessed);
  return {
    hello: updatedHello,
    isProcessed: state.isProcessed // boolean 필드 유지 (또는 필요시 수정)
  };
}

export function nodeThree(state: typeof StateAnnotation.State) {
  console.log("node_three - 입력:", state.hello, "isProcessed:", state.isProcessed);
  // 상태 수정: " [node_three 처리됨]" 추가
  const updatedHello = `${state.hello} [node_three 처리됨]`;
  console.log("node_three - 출력:", updatedHello, "isProcessed:", state.isProcessed);
  return {
    hello: updatedHello,
    isProcessed: state.isProcessed // boolean 필드 유지
  };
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
export async function runFirstGraph(initialState: { hello: string; isProcessed?: boolean }) {
  const graph = createFirstGraph();
  // isProcessed가 제공되지 않으면 기본값 false로 설정
  const state = {
    hello: initialState.hello,
    isProcessed: initialState.isProcessed ?? false,
  };
  const result = await graph.invoke(state);
  return result;
}

