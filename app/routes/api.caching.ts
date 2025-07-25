/**
 * LangGraph Node Caching API 라우트
 * Node Caching 예제를 실행하는 API 엔드포인트
 */
import type { Route } from "./+types/api.caching";
import { runCachingGraph } from "~/lib/langgraph/caching";

/**
 * POST 요청으로 Node Caching 그래프 실행
 * 
 * Request body:
 * {} (빈 객체 또는 time 필드 포함)
 * 
 * Response:
 * {
 *   "success": true,
 *   "result": {
 *     "time": "2025-01-XX XX:XX:XX.XXXZ"
 *   },
 *   "message": "Caching graph executed successfully"
 * }
 */
export async function action({ request }: Route.ActionArgs) {
    try {
        const body = await request.json();
        
        // 빈 객체 또는 time 필드가 있는 객체를 받을 수 있음
        const initialState = body || {};

        // Node Caching 그래프 실행
        const result = await runCachingGraph(initialState);

        return new Response(
            JSON.stringify({
                success: true,
                result,
                message: "Caching graph executed successfully",
            }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Caching graph execution error:", error);
        return new Response(
            JSON.stringify({
                error: "Failed to execute Caching graph",
                message: error instanceof Error ? error.message : "Unknown error",
            }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        );
    }
}

/**
 * GET 요청으로 API 정보 반환
 */
export async function loader() {
    return new Response(
        JSON.stringify({
            message: "LangGraph Node Caching API endpoint",
            description: "Node Caching 예제를 실행하는 엔드포인트입니다. node_two의 결과가 캐시되어 재사용됩니다.",
            usage: {
                method: "POST",
                endpoint: "/api/caching",
                body: {
                    description: "빈 객체 {} 또는 time 필드 포함 객체 (선택적)",
                },
                example: {},
                response: {
                    success: true,
                    result: {
                        time: "2025-01-XX XX:XX:XX.XXXZ",
                    },
                    message: "Caching graph executed successfully",
                },
            },
            concepts: {
                nodeCaching: "Node Caching - 특정 노드의 결과를 캐시하여 재사용",
                ttl: "TTL (Time To Live) - 캐시 유효 시간 (현재 버전에서는 주석 처리됨)",
                cachePolicy: "CachePolicy - 노드에 적용되는 캐시 정책 (최신 버전 필요)",
                inMemoryCache: "InMemoryCache - 메모리 기반 캐시 구현",
                note: "현재 LangGraph.js 0.2.0 버전에서는 cachePolicy가 지원되지 않을 수 있습니다. 최신 버전으로 업그레이드가 필요합니다.",
            },
        }),
        {
            status: 200,
            headers: { "Content-Type": "application/json" },
        }
    );
}

