/**
 * LangGraph Send API 라우트
 * Send API 예제를 실행하는 API 엔드포인트
 */
import type { Route } from "./+types/api.send-api";
import { runSendApiGraph } from "~/lib/langgraph/send-api";

/**
 * POST 요청으로 Send API 그래프 실행
 * 
 * Request body:
 * {
 *   "tasks": ["task_1", "task_2", "task_3"] (선택적)
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "result": {
 *     "tasks": ["task_1", "task_2", "task_3"],
 *     "results": ["[처리됨] task_1", "[처리됨] task_2", "[처리됨] task_3"],
 *     "finalResult": "[처리됨] task_1\n[처리됨] task_2\n[처리됨] task_3"
 *   },
 *   "message": "Send API graph executed successfully"
 * }
 */
export async function action({ request }: Route.ActionArgs) {
    try {
        const body = await request.json();
        const { tasks } = body;

        // tasks가 제공되지 않으면 기본값 사용
        const initialState = tasks 
            ? { tasks: Array.isArray(tasks) ? tasks : [tasks] }
            : {}; // 빈 객체 (orchestrator가 기본 작업 목록 생성)

        // Send API 그래프 실행
        const result = await runSendApiGraph(initialState);

        return new Response(
            JSON.stringify({
                success: true,
                result,
                message: "Send API graph executed successfully",
            }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Send API graph execution error:", error);
        return new Response(
            JSON.stringify({
                error: "Failed to execute Send API graph",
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
            message: "LangGraph Send API endpoint",
            description: "Send API 예제를 실행하는 엔드포인트입니다. 작업 목록을 받아 병렬로 처리하고 결과를 집계합니다.",
            usage: {
                method: "POST",
                endpoint: "/api/send-api",
                body: {
                    tasks: "string[] (optional) - 처리할 작업 목록",
                },
                examples: [
                    {
                        tasks: ["task_1", "task_2", "task_3"],
                        description: "3개의 작업을 병렬로 처리",
                    },
                    {},
                    {
                        description: "빈 객체 - orchestrator가 기본 작업 목록 생성",
                    },
                ],
                response: {
                    success: true,
                    result: {
                        tasks: ["task_1", "task_2", "task_3"],
                        results: ["[처리됨] task_1", "[처리됨] task_2", "[처리됨] task_3"],
                        finalResult: "[처리됨] task_1\n[처리됨] task_2\n[처리됨] task_3",
                    },
                    message: "Send API graph executed successfully",
                },
            },
            concepts: {
                sendAPI: "Send API - 동적으로 노드에 메시지 전송",
                parallelExecution: "병렬 실행 - 여러 worker 노드가 동시에 실행됨",
                mapReduce: "Map-Reduce 패턴 - 작업을 분산 처리 후 결과 집계",
                orchestratorWorker: "Orchestrator-Worker 패턴 - 작업 분배 및 병렬 처리",
                sendClass: "Send 클래스 - new Send('nodeName', { stateData })",
                example: "assignWorkers 함수가 Send 객체 배열을 반환하여 병렬 실행",
            },
        }),
        {
            status: 200,
            headers: { "Content-Type": "application/json" },
        }
    );
}

