/**
 * LangGraph.js 예제 코드
 * Python LangGraph 코드를 TypeScript로 변환하는 방법을 보여주는 예제
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";

/**
 * 상태 타입 정의
 */
interface AgentState {
  messages: Array<{
    role: "human" | "assistant" | "system";
    content: string;
  }>;
}

/**
 * 상태 Annotation
 */
const AgentStateAnnotation = Annotation.Root({
  messages: Annotation<AgentState["messages"]>,
});

/**
 * 예제: 간단한 LangGraph 에이전트
 * Python 코드를 변환할 때 이 패턴을 참고하세요
 */
export function createExampleAgent() {
  // LLM 초기화 (Python의 ChatOpenAI와 유사)
  const llm = new ChatOpenAI({
    modelName: "gpt-4",
    temperature: 0,
  });

  // 노드 함수 정의
  const callModel = async (state: typeof AgentStateAnnotation.State) => {
    const response = await llm.invoke(state.messages);
    return {
      messages: [...state.messages, response],
    };
  };

  // 그래프 생성 및 컴파일
  const workflow = new StateGraph(AgentStateAnnotation)
    .addNode("agent", callModel)
    .addEdge(START, "agent")
    .addEdge("agent", END)
    .compile();

  return workflow;
}

/**
 * 그래프 실행 예제
 */
export async function runExampleAgent() {
  const agent = createExampleAgent();
  
  const result = await agent.invoke({
    messages: [
      {
        role: "human",
        content: "Hello, how are you?",
      },
    ],
  });

  return result;
}

