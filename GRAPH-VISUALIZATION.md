# LangGraph 시각화

## first-graph.ts 그래프 구조

### 그래프 다이어그램

```mermaid
graph LR
    START([START]) --> node_one[node_one]
    node_one --> node_two[node_two]
    node_two --> node_three[node_three]
    node_three --> END([END])
    
    style START fill:#90EE90
    style END fill:#FFB6C1
    style node_one fill:#87CEEB
    style node_two fill:#87CEEB
    style node_three fill:#87CEEB
```

### 실행 흐름

```
┌─────────┐
│  START  │
└────┬────┘
     │
     ▼
┌──────────┐
│ node_one │  console.log("node_one")
│          │  return state
└────┬─────┘
     │
     ▼
┌──────────┐
│ node_two │  console.log("node_two")
│          │  return state
└────┬─────┘
     │
     ▼
┌────────────┐
│ node_three │  console.log("node_three")
│            │  return state
└────┬───────┘
     │
     ▼
┌───────┐
│  END  │
└───────┘
```

### 상태 전달 (Graph State)

```
입력: { hello: "Hello, LangGraph!" }
    │
    ▼
┌─────────────────────────────────────┐
│ State: { hello: "Hello, LangGraph!" }│
└─────────────────────────────────────┘
    │
    ├─→ node_one → 상태 수정: "[node_one 처리됨]" 추가
    │   { hello: "Hello, LangGraph! [node_one 처리됨]" }
    │
    ├─→ node_two → 상태 수정: "[node_two 처리됨]" 추가
    │   { hello: "Hello, LangGraph! [node_one 처리됨] [node_two 처리됨]" }
    │
    └─→ node_three → 상태 수정: "[node_three 처리됨]" 추가
        { hello: "Hello, LangGraph! [node_one 처리됨] [node_two 처리됨] [node_three 처리됨]" }
    │
    ▼
출력: { hello: "Hello, LangGraph! [node_one 처리됨] [node_two 처리됨] [node_three 처리됨]" }
```

### 코드 구조

```typescript
StateGraph(StateAnnotation)
  .addNode("node_one", nodeOne)      // 노드 1 추가
  .addNode("node_two", nodeTwo)       // 노드 2 추가
  .addNode("node_three", nodeThree)   // 노드 3 추가
  .addEdge(START, "node_one")         // START → node_one
  .addEdge("node_one", "node_two")    // node_one → node_two
  .addEdge("node_two", "node_three")  // node_two → node_three
  .addEdge("node_three", END)         // node_three → END
  .compile()                          // 그래프 컴파일
```

### 실행 예시 (Graph State 적용)

**입력:**
```json
{
  "hello": "Hello, LangGraph!"
}
```

**실행 과정:**
1. START → 초기 상태 전달: `"Hello, LangGraph!"`
2. node_one 실행 → 상태 수정: `"Hello, LangGraph! [node_one 처리됨]"`
3. node_two 실행 → 상태 수정: `"Hello, LangGraph! [node_one 처리됨] [node_two 처리됨]"`
4. node_three 실행 → 상태 수정: `"Hello, LangGraph! [node_one 처리됨] [node_two 처리됨] [node_three 처리됨]"`
5. END → 최종 결과 반환

**출력:**
```json
{
  "hello": "Hello, LangGraph! [node_one 처리됨] [node_two 처리됨] [node_three 처리됨]"
}
```

**상태 변경 흐름:**
```
입력: "Hello, LangGraph!"
    ↓
node_one: "Hello, LangGraph! [node_one 처리됨]"
    ↓
node_two: "Hello, LangGraph! [node_one 처리됨] [node_two 처리됨]"
    ↓
node_three: "Hello, LangGraph! [node_one 처리됨] [node_two 처리됨] [node_three 처리됨]"
    ↓
출력: 최종 수정된 상태
```

### 노드별 동작 (Graph State 적용)

| 노드 | 동작 | 상태 변경 |
|------|------|----------|
| `node_one` | 입력 상태 로그 출력 | `hello`에 ` [node_one 처리됨]` 추가 |
| `node_two` | 입력 상태 로그 출력 | `hello`에 ` [node_two 처리됨]` 추가 |
| `node_three` | 입력 상태 로그 출력 | `hello`에 ` [node_three 처리됨]` 추가 |

**Graph State 개념:** 각 노드가 상태를 수정하여 다음 노드로 전달합니다. 상태는 그래프를 통과하면서 누적적으로 변경됩니다.

