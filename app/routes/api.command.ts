/**
 * LangGraph Command API 라우트
 * Command 예제를 실행하는 API 엔드포인트
 */
import type { Route } from "./+types/api.command";
import { runCommandGraph, resumeCommandGraph, getCommandGraphState } from "~/lib/langgraph/command";

/**
 * POST 요청으로 Command 그래프 실행 또는 재개
 * 
 * Request body (초기 실행):
 * {
 *   "text": "Hello World"
 * }
 * 
 * Request body (재개):
 * {
 *   "resume": "승인" | "거부" | true | false
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "result": {
 *     "text": "[처리됨] Hello World",
 *     "approved": true,
 *     "finalResult": "승인됨: [처리됨] Hello World"
 *   },
 *   "message": "Command graph executed successfully",
 *   "interrupted": false
 * }
 * 
 * 또는 interrupt 발생 시:
 * {
 *   "success": true,
 *   "interrupted": true,
 *   "message": "Graph execution interrupted. Please provide resume value.",
 *   "interruptData": {
 *     "question": "이 텍스트를 승인하시겠습니까?",
 *     "text": "[처리됨] Hello World",
 *     "options": ["승인", "거부"]
 *   }
 * }
 */
export async function action({ request }: Route.ActionArgs) {
    try {
        const body = await request.json();
        
        // resume 필드가 있으면 재개, 없으면 초기 실행
        if (body.resume !== undefined) {
            // Command로 재개
            const resumeValue = body.resume;
            const threadId = body.threadId;
            
            if (!threadId) {
                return new Response(
                    JSON.stringify({ error: "Invalid input. 'threadId' field is required for resume." }),
                    {
                        status: 400,
                        headers: { "Content-Type": "application/json" },
                    }
                );
            }
            
            const result = await resumeCommandGraph(resumeValue, threadId);
            
            return new Response(
                JSON.stringify({
                    success: true,
                    result,
                    message: "Command graph resumed successfully",
                    interrupted: false,
                }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } else {
            // 초기 실행
            const { text } = body;
            
            if (!text || typeof text !== "string") {
                return new Response(
                    JSON.stringify({ error: "Invalid input. 'text' field is required and must be a string." }),
                    {
                        status: 400,
                        headers: { "Content-Type": "application/json" },
                    }
                );
            }
            
            // stream()을 사용하여 interrupt 감지
            const result = await runCommandGraph({ text });
            
            if (result.interrupted) {
                // interrupt 발생
                return new Response(
                    JSON.stringify({
                        success: true,
                        interrupted: true,
                        message: "Graph execution interrupted. Please provide resume value.",
                        interruptData: result.interruptData,
                        state: result.state,
                        threadId: result.threadId, // thread_id 반환
                    }),
                    {
                        status: 200,
                        headers: { "Content-Type": "application/json" },
                    }
                );
            } else {
                // 정상 완료
                return new Response(
                    JSON.stringify({
                        success: true,
                        result: result.state,
                        message: "Command graph executed successfully",
                        interrupted: false,
                        threadId: result.threadId,
                    }),
                    {
                        status: 200,
                        headers: { "Content-Type": "application/json" },
                    }
                );
            }
        }
    } catch (error) {
        console.error("Command graph execution error:", error);
        return new Response(
            JSON.stringify({
                error: "Failed to execute Command graph",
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
            message: "LangGraph Command API endpoint",
            description: "Command 예제를 실행하는 엔드포인트입니다. interrupt()로 일시 중지하고 Command로 재개합니다.",
            usage: {
                method: "POST",
                endpoint: "/api/command",
                body: {
                    description: "초기 실행 또는 재개",
                    initialExecution: {
                        text: "string (required) - 처리할 텍스트",
                    },
                    resume: {
                        resume: "string | boolean (required) - 재개 값 ('승인', '거부', true, false)",
                    },
                },
                examples: [
                    {
                        description: "초기 실행",
                        body: { text: "Hello World" },
                    },
                    {
                        description: "재개 (승인)",
                        body: { resume: "승인" },
                    },
                    {
                        description: "재개 (거부)",
                        body: { resume: "거부" },
                    },
                ],
                response: {
                    success: true,
                    result: {
                        text: "[처리됨] Hello World",
                        approved: true,
                        finalResult: "승인됨: [처리됨] Hello World",
                    },
                    message: "Command graph executed successfully",
                    interrupted: false,
                },
            },
            concepts: {
                command: "Command - Human-in-the-Loop 패턴에서 사용하는 재개 명령",
                interrupt: "interrupt() - 실행을 일시 중지하고 사용자 입력 대기",
                humanInTheLoop: "Human-in-the-Loop - 사용자가 워크플로우에 개입하는 패턴",
                checkpointer: "Checkpointer - interrupt()를 사용하려면 MemorySaver checkpointer 필요",
                resume: "resume - Command({ resume: value })로 그래프 재개",
                example: "interrupt()로 일시 중지 → Command({ resume: value })로 재개",
            },
        }),
        {
            status: 200,
            headers: { "Content-Type": "application/json" },
        }
    );
}

