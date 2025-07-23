/**
 * LangGraph API 라우트
 * 서버 사이드에서 LangGraph를 실행하는 API 엔드포인트
 */
import type { Route } from "./+types/api.graph";
import { runFirstGraph } from "~/lib/langgraph/first-graph";

/**
 * POST 요청으로 그래프 실행
 * 
 * Request body:
 * {
 *   "hello": "initial message",
 *   "isProcessed": false (optional, default: false)
 * }
 */
export async function action({ request }: Route.ActionArgs) {
    try {
        const body = await request.json();
        const { hello, isProcessed } = body;

        if (!hello || typeof hello !== "string") {
            return new Response(
                JSON.stringify({ error: "Invalid input. 'hello' field is required and must be a string." }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // 그래프 실행 (isProcessed는 선택적)
        const result = await runFirstGraph({
            hello,
            isProcessed: isProcessed ?? false
        });

        return new Response(
            JSON.stringify({
                success: true,
                result,
                message: "Graph executed successfully",
            }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Graph execution error:", error);
        return new Response(
            JSON.stringify({
                error: "Failed to execute graph",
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
 * GET 요청으로 그래프 정보 반환
 */
export async function loader() {
    return new Response(
        JSON.stringify({
            message: "LangGraph API endpoint",
            usage: {
                method: "POST",
                endpoint: "/api/graph",
                body: {
                    hello: "string (required)",
                    isProcessed: "boolean (optional, default: false)",
                },
                example: {
                    hello: "Hello, LangGraph!",
                    isProcessed: false,
                },
            },
        }),
        {
            status: 200,
            headers: { "Content-Type": "application/json" },
        }
    );
}

