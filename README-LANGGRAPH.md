# LangGraph Python to Node.js 변환 가이드

이 프로젝트는 Python LangGraph 코드를 Node.js/TypeScript로 변환하기 위한 설정이 포함되어 있습니다.

## 설치된 패키지

Python `pyproject.toml`의 의존성을 Node.js로 변환:

| Python 패키지 | Node.js 패키지 | 용도 |
|--------------|---------------|------|
| `langchain[openai]` | `@langchain/core`, `@langchain/openai` | LangChain 핵심 및 OpenAI 통합 |
| `langgraph` | `@langchain/langgraph` | LangGraph 그래프 오케스트레이션 |
| `python-dotenv` | `dotenv` | 환경 변수 관리 |
| `langgraph-checkpoint-sqlite` | (확인 필요) | SQLite 체크포인트 저장소 |
| `langgraph-cli[inmem]` | (확인 필요) | LangGraph CLI 도구 |

## 주요 차이점

### 1. 상태 정의

**Python:**
```python
from typing import TypedDict
from langgraph.graph import StateGraph

class State(TypedDict):
    messages: list[dict]
```

**TypeScript:**
```typescript
import { StateGraph, Annotation } from "@langchain/langgraph";

const StateAnnotation = Annotation.Root({
  messages: Annotation<Array<{ role: string; content: string }>>,
});
```

### 2. 그래프 생성

**Python:**
```python
workflow = StateGraph(State)
    .add_node("node_name", node_function)
    .add_edge(START, "node_name")
    .compile()
```

**TypeScript:**
```typescript
const workflow = new StateGraph(StateAnnotation)
  .addNode("node_name", nodeFunction)
  .addEdge(START, "node_name")
  .compile();
```

### 3. 노드 함수

**Python:**
```python
def my_node(state: State) -> State:
    return {"messages": state["messages"] + [new_message]}
```

**TypeScript:**
```typescript
function myNode(state: typeof StateAnnotation.State) {
  return {
    messages: [...state.messages, newMessage],
  };
}
```

### 4. 조건부 엣지

**Python:**
```python
workflow.add_conditional_edges(
    "node_name",
    routing_function,
    {"path1": "node1", "path2": "node2"}
)
```

**TypeScript:**
```typescript
workflow.addConditionalEdges(
  "node_name",
  routingFunction,
  {
    path1: "node1",
    path2: "node2",
  }
);
```

## 다음 단계

1. Python 코드를 제공해주시면 TypeScript로 변환하겠습니다.
2. `app/lib/langgraph.ts` 파일을 참고하여 그래프를 구성하세요.
3. 환경 변수는 `.env` 파일에 설정하세요 (Python의 `.env`와 동일).

## 참고 자료

- [LangGraph.js 공식 문서](https://github.com/langchain-ai/langgraphjs)
- [LangGraph.js 예제](https://github.com/langchain-ai/langgraphjs/tree/main/examples)

