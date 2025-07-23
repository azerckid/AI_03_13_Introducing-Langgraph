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

## 서버 사이드 실행

Python 코드가 TypeScript로 변환되어 서버 사이드에서 실행됩니다.

### API 엔드포인트

**POST `/api/graph`** - 첫 번째 그래프 실행

```bash
curl -X POST http://localhost:5173/api/graph \
  -H "Content-Type: application/json" \
  -d '{"hello": "Hello, LangGraph!"}'
```

**GET `/api/graph`** - API 사용법 확인

```bash
curl http://localhost:5173/api/graph
```

### 프론트엔드에서 사용

`home.tsx`에서 API를 호출할 수 있습니다:

```typescript
// app/routes/home.tsx에서
const response = await fetch("/api/graph", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ hello: "Hello from frontend!" }),
});
const data = await response.json();
```

### 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하세요:

```env
# OpenAI API Key (필요한 경우)
OPENAI_API_KEY=your-api-key-here

# 기타 환경 변수
NODE_ENV=development
```

## 다음 단계

1. ✅ Python 코드를 TypeScript로 변환 완료 (`app/lib/langgraph/first-graph.ts`)
2. ✅ 서버 사이드 API 라우트 생성 완료 (`app/routes/api.graph.ts`)
3. `home.tsx`에서 API를 호출하여 프론트엔드와 연동
4. 추가 Python 코드가 있으면 계속 변환 가능

## 참고 자료

- [LangGraph.js 공식 문서](https://github.com/langchain-ai/langgraphjs)
- [LangGraph.js 예제](https://github.com/langchain-ai/langgraphjs/tree/main/examples)
- [React Router v7 문서](https://reactrouter.com/)

