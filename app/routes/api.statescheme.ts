/**
 * LangGraph State Schema API 라우트
 * State Schema 예제를 실행하는 API 엔드포인트
 */
import type { Route } from "./+types/api.statescheme";
import { runStateSchemaGraph } from "~/lib/langgraph/statescheme";

/**
 * POST 요청으로 State Schema 그래프 실행
 * 
 * Request body:
 * {
 *   "hello": "initial message"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "result": {
 *     "bye": "world"
 *   },
 *   "message": "Graph executed successfully"
 * }
 */
export async function action({ request }: Route.ActionArgs) {
    try {
        const body = await request.json();
        const { hello } = body;

        if (!hello || typeof hello !== "string") {
            return new Response(
                JSON.stringify({ error: "Invalid input. 'hello' field is required and must be a string." }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // State Schema 그래프 실행
        const result = await runStateSchemaGraph({ hello });

        return new Response(
            JSON.stringify({
                success: true,
                result,
                message: "State Schema graph executed successfully",
            }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("State Schema graph execution error:", error);
        return new Response(
            JSON.stringify({
                error: "Failed to execute State Schema graph",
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
            message: "LangGraph State Schema API endpoint",
            description: "State Schema 예제를 실행하는 엔드포인트입니다. InputState를 받아 OutputState만 반환합니다.",
            usage: {
                method: "POST",
                endpoint: "/api/statescheme",
                body: {
                    hello: "string (required)",
                },
                example: {
                    hello: "world",
                },
                response: {
                    success: true,
                    result: {
                        bye: "world",
                    },
                    message: "State Schema graph executed successfully",
                },
            },
            concepts: {
                inputSchema: "InputState - 그래프 입력 스키마 (hello: string)",
                outputSchema: "OutputState - 그래프 출력 스키마 (bye: string)",
                privateState: "PrivateState - 내부 노드 간 전달되는 상태 (a: number, b: number)",
                megaPrivate: "MegaPrivate - 추가 내부 상태 (secret: boolean)",
            },
        }),
        {
            status: 200,
            headers: { "Content-Type": "application/json" },
        }
    );
}

