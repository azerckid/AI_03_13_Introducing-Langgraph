/**
 * LangGraph Conditional Edges 예제
 * Python 노트북을 TypeScript로 변환
 * 
 * Python 원본:
 * - State에 path 필드 추가
 * - add_conditional_edges를 사용한 조건부 라우팅
 * - 상태에 따라 다른 노드로 분기
 * 
 * 13.7 Conditional Edges:
 * - 상태에 따라 동적으로 다음 노드를 선택
 * - 라우팅 함수를 사용하여 분기 결정
 * - 복잡한 워크플로우 구현 가능
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

/**
 * State 타입 정의
 * path 필드는 다음 노드를 결정하는 데 사용
 * message 필드는 각 노드에서 추가되는 메시지
 */
export interface State {
    path: string;
    message: string;
}

/**
 * State Annotation 정의
 */
export const StateAnnotation = Annotation.Root({
    path: Annotation<string>,
    message: Annotation<string>,
});

/**
 * 노드 함수들
 */
function nodeOne(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_one ->", state);
    // path를 설정하여 다음 노드를 결정
    // 예제: 입력에 따라 "path_a" 또는 "path_b" 설정
    const path = state.path || "path_a"; // 기본값은 "path_a"
    console.log("node_one - path 설정:", path);
    return {
        path,
        message: "node_one 처리됨",
    };
}

function nodeTwo(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_two ->", state);
    return {
        message: `${state.message || ""} -> node_two 처리됨`,
    };
}

function nodeThree(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_three ->", state);
    return {
        message: `${state.message || ""} -> node_three 처리됨`,
    };
}

function nodeFour(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_four ->", state);
    return {
        message: `${state.message || ""} -> node_four 처리됨`,
    };
}

/**
 * 라우팅 함수
 * 상태를 받아 다음 노드를 결정
 * 
 * @param state 현재 그래프 상태
 * @returns 다음 노드 이름 또는 노드 이름 배열
 */
function routeFunction(state: typeof StateAnnotation.State): string {
    console.log("routeFunction 호출 - path:", state.path);
    
    // path 값에 따라 다음 노드 결정
    if (state.path === "path_a") {
        return "node_two";
    } else if (state.path === "path_b") {
        return "node_three";
    } else {
        // 기본값: node_two로 이동
        return "node_two";
    }
}

/**
 * 그래프 생성 및 컴파일
 * Conditional Edges를 사용하여 동적 라우팅 구현
 */
export function createConditionalEdgeGraph() {
    const graphBuilder = new StateGraph(StateAnnotation)
        .addNode("node_one", nodeOne)
        .addNode("node_two", nodeTwo)
        .addNode("node_three", nodeThree)
        .addNode("node_four", nodeFour)
        // START에서 node_one으로 고정 엣지
        .addEdge(START, "node_one")
        // node_one에서 조건부 엣지 추가
        // routeFunction의 반환값에 따라 다음 노드 결정
        .addConditionalEdges(
            "node_one",
            routeFunction,
            {
                // 라우팅 함수의 출력을 노드 이름으로 매핑
                node_two: "node_two",
                node_three: "node_three",
            }
        )
        // node_two와 node_three 모두 node_four로 이동
        .addEdge("node_two", "node_four")
        .addEdge("node_three", "node_four")
        // node_four에서 END로 이동
        .addEdge("node_four", END)
        .compile();

    return graphBuilder;
}

/**
 * 그래프 실행 함수
 * 
 * 입력: State 형태의 객체 (path 필드 포함)
 * 출력: State 형태의 객체 (message 필드 포함)
 * 
 * Python 원본:
 * graph.invoke({"path": "path_a"})
 * 
 * 동작:
 * - path가 "path_a"이면: node_one -> node_two -> node_four -> END
 * - path가 "path_b"이면: node_one -> node_three -> node_four -> END
 */
export async function runConditionalEdgeGraph(initialState: { path: string }): Promise<State> {
    const graph = createConditionalEdgeGraph();
    const result = await graph.invoke(initialState);
    return result;
}

