/**
 * LangGraph.js 기본 설정 및 유틸리티
 * Python LangGraph 코드를 TypeScript로 변환할 때 사용할 기본 구조
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

/**
 * 기본 상태 타입 정의
 * Python 코드의 상태 구조에 맞게 수정 필요
 */
export interface GraphState {
  messages: Array<{
    role: "human" | "assistant" | "system";
    content: string;
  }>;
  // 추가 상태 필드들을 여기에 정의
  [key: string]: unknown;
}

/**
 * 상태 Annotation 정의
 * Python의 TypedDict와 유사한 역할
 */
export const StateAnnotation = Annotation.Root({
  messages: Annotation<GraphState["messages"]>,
});

/**
 * 기본 그래프 생성 함수
 * Python 코드를 변환할 때 이 구조를 기반으로 작성
 */
export function createBasicGraph() {
  const workflow = new StateGraph(StateAnnotation)
    // 노드 추가 예시
    // .addNode("nodeName", nodeFunction)
    // .addEdge(START, "nodeName")
    // .addEdge("nodeName", END)
    .compile();

  return workflow;
}

/**
 * 노드 함수 예시
 * Python의 node 함수를 TypeScript로 변환할 때 참고
 */
export function exampleNode(state: typeof StateAnnotation.State) {
  // 상태 업데이트 및 로직 처리
  return {
    messages: [...state.messages],
  };
}

