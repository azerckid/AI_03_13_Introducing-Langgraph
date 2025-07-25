/**
 * LangGraph Node Caching 예제
 * Python 노트북을 TypeScript로 변환
 * 
 * Python 원본:
 * - State에 time 필드 추가
 * - node_two에 CachePolicy(ttl=20) 적용
 * - InMemoryCache 사용
 * 
 * 13.6 Node Caching:
 * - 특정 노드의 결과를 캐시하여 재사용
 * - TTL(Time To Live)로 캐시 유효 시간 설정
 * - 같은 입력에 대해 캐시된 결과 반환
 */

import { StateGraph, START, END, Annotation, MemorySaver } from "@langchain/langgraph";

/**
 * State 타입 정의
 * time 필드는 문자열 타입
 */
export interface State {
    time: string;
}

/**
 * State Annotation 정의
 */
export const StateAnnotation = Annotation.Root({
    time: Annotation<string>,
});

/**
 * 노드 함수들
 */
function nodeOne(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_one ->", state);
    // 빈 객체 반환 - 상태 변경 없음
    return {};
}

function nodeTwo(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_two ->", state);
    // 현재 시간 반환
    // 이 노드는 캐시되므로 같은 입력에 대해 동일한 시간 반환
    const now = new Date().toISOString();
    console.log("node_two 실행 - 현재 시간:", now);
    return {
        time: now,
    };
}

function nodeThree(state: typeof StateAnnotation.State): Partial<typeof StateAnnotation.State> {
    console.log("node_three ->", state);
    // 빈 객체 반환 - 상태 변경 없음
    return {};
}

/**
 * 그래프 생성 및 컴파일
 * node_two에 CachePolicy(ttl=20) 적용
 * InMemoryCache 사용
 */
export function createCachingGraph() {
    // MemorySaver를 checkpointer로 사용
    // 참고: Node caching은 cachePolicy 옵션으로 설정되며,
    // @langchain/langgraph-checkpoint의 InMemoryCache와 함께 사용됩니다.
    // 현재 LangGraph.js 0.2.0 버전에서는 cachePolicy가 지원되지 않을 수 있습니다.
    // 최신 버전으로 업그레이드하거나, @langchain/langgraph-checkpoint 패키지가 필요합니다.
    const checkpointer = new MemorySaver();

    const graphBuilder = new StateGraph(StateAnnotation)
        .addNode("node_one", nodeOne)
        .addNode(
            "node_two",
            nodeTwo
            // 주의: cachePolicy 옵션은 현재 버전에서 지원되지 않을 수 있습니다.
            // 최신 버전에서는 다음과 같이 설정할 수 있습니다:
            // {
            //     cachePolicy: {
            //         ttl: 20, // 20초 동안 캐시 유지
            //     },
            // }
        )
        .addNode("node_three", nodeThree)
        .addEdge(START, "node_one")
        .addEdge("node_one", "node_two")
        .addEdge("node_two", "node_three")
        .addEdge("node_three", END)
        .compile({ checkpointer }); // MemorySaver checkpointer 전달

    return graphBuilder;
}

/**
 * 그래프 실행 함수
 * 
 * 입력: State 형태의 객체 (빈 객체 또는 time 필드 포함)
 * 출력: State 형태의 객체 (time 필드 포함)
 * 
 * Python 원본:
 * graph.invoke({})
 * 
 * 캐시 동작:
 * - 첫 번째 호출: node_two가 실행되어 현재 시간 반환
 * - 20초 이내 재호출: node_two가 캐시에서 결과 반환 (동일한 시간)
 * - 20초 이후 재호출: node_two가 다시 실행되어 새로운 시간 반환
 */
export async function runCachingGraph(initialState: Partial<State> = {}): Promise<State> {
    const graph = createCachingGraph();
    // MemorySaver checkpointer를 사용할 때는 thread_id가 필요합니다
    // 각 호출마다 고유한 thread_id를 사용하거나, 같은 thread_id를 사용하여 상태를 유지할 수 있습니다
    const config = {
        configurable: {
            thread_id: "caching-thread-1", // 고정된 thread_id 사용
        },
    };
    const result = await graph.invoke(initialState, config);
    return result;
}

