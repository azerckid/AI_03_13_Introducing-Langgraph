/**
 * LangGraph Reducer Functions API 라우트
 * Reducer Functions 예제를 실행하는 API 엔드포인트
 */
import type { Route } from "./+types/api.reducer";
import { runReducerGraph } from "~/lib/langgraph/reducer";

/**
 * POST 요청으로 Reducer Functions 그래프 실행
 * 
 * Request body:
 * {
 *   "messages": ["Hello!"]
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "result": {
 *     "messages": ["Hello!", "Hello!", "Hello, nice to meet you!"]
 *   },
 *   "message": "Reducer graph executed successfully"
 * }
 */
export async function action({ request }: Route.ActionArgs) {
    try {
        const body = await request.json();
        const { messages } = body;

        if (!messages || !Array.isArray(messages)) {
            return new Response(
                JSON.stringify({ error: "Invalid input. 'messages' field is required and must be an array of strings." }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // 모든 요소가 문자열인지 확인
        if (!messages.every((msg: unknown) => typeof msg === "string")) {
            return new Response(
                JSON.stringify({ error: "Invalid input. All elements in 'messages' array must be strings." }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // Reducer Functions 그래프 실행
        const result = await runReducerGraph({ messages });

        return new Response(
            JSON.stringify({
                success: true,
                result,
                message: "Reducer graph executed successfully",
            }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Reducer graph execution error:", error);
        return new Response(
            JSON.stringify({
                error: "Failed to execute Reducer graph",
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
            message: "LangGraph Reducer Functions API endpoint",
            description: "Reducer Functions 예제를 실행하는 엔드포인트입니다. messages 배열을 받아 reducer 함수로 병합된 결과를 반환합니다.",
            usage: {
                method: "POST",
                endpoint: "/api/reducer",
                body: {
                    messages: "string[] (required)",
                },
                example: {
                    messages: ["Hello!"],
                },
                response: {
                    success: true,
                    result: {
                        messages: ["Hello!", "Hello!", "Hello, nice to meet you!"],
                    },
                    message: "Reducer graph executed successfully",
                },
            },
            concepts: {
                reducerFunction: "Reducer Functions - 배열 필드에 적용되는 병합 함수",
                arrayMerging: "노드에서 반환한 배열이 기존 배열과 reducer 함수로 병합됨",
                defaultValue: "기본값으로 빈 배열([]) 사용",
                example: "messages: Annotation<string[]>({ reducer: (x, y) => x.concat(y), default: () => [] })",
            },
        }),
        {
            status: 200,
            headers: { "Content-Type": "application/json" },
        }
    );
}

