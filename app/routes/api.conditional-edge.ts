/**
 * LangGraph Conditional Edges API 라우트
 * Conditional Edges 예제를 실행하는 API 엔드포인트
 */
import type { Route } from "./+types/api.conditional-edge";
import { runConditionalEdgeGraph } from "~/lib/langgraph/conditional-edge";

/**
 * POST 요청으로 Conditional Edges 그래프 실행
 * 
 * Request body:
 * {
 *   "path": "path_a" | "path_b"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "result": {
 *     "path": "path_a",
 *     "message": "node_one 처리됨 -> node_two 처리됨 -> node_four 처리됨"
 *   },
 *   "message": "Conditional Edge graph executed successfully"
 * }
 */
export async function action({ request }: Route.ActionArgs) {
    try {
        const body = await request.json();
        const { path } = body;

        if (!path || typeof path !== "string") {
            return new Response(
                JSON.stringify({ error: "Invalid input. 'path' field is required and must be a string (e.g., 'path_a' or 'path_b')." }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // Conditional Edges 그래프 실행
        const result = await runConditionalEdgeGraph({ path });

        return new Response(
            JSON.stringify({
                success: true,
                result,
                message: "Conditional Edge graph executed successfully",
            }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Conditional Edge graph execution error:", error);
        return new Response(
            JSON.stringify({
                error: "Failed to execute Conditional Edge graph",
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
            message: "LangGraph Conditional Edges API endpoint",
            description: "Conditional Edges 예제를 실행하는 엔드포인트입니다. path 값에 따라 다른 노드로 분기됩니다.",
            usage: {
                method: "POST",
                endpoint: "/api/conditional-edge",
                body: {
                    path: "string (required) - 'path_a' or 'path_b'",
                },
                examples: [
                    {
                        path: "path_a",
                        description: "node_one -> node_two -> node_four -> END",
                    },
                    {
                        path: "path_b",
                        description: "node_one -> node_three -> node_four -> END",
                    },
                ],
                response: {
                    success: true,
                    result: {
                        path: "path_a",
                        message: "node_one 처리됨 -> node_two 처리됨 -> node_four 처리됨",
                    },
                    message: "Conditional Edge graph executed successfully",
                },
            },
            concepts: {
                conditionalEdges: "Conditional Edges - 상태에 따라 동적으로 다음 노드를 선택",
                routingFunction: "라우팅 함수 - 현재 상태를 받아 다음 노드를 결정하는 함수",
                pathMap: "Path Map - 라우팅 함수의 출력을 노드 이름으로 매핑하는 객체",
                dynamicRouting: "동적 라우팅 - 조건에 따라 다른 경로로 이동하는 기능",
                example: "addConditionalEdges('node_one', routeFunction, { node_two: 'node_two', node_three: 'node_three' })",
            },
        }),
        {
            status: 200,
            headers: { "Content-Type": "application/json" },
        }
    );
}

