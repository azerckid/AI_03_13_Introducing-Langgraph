/**
 * LangGraph API 호출 커스텀 훅
 * API 요청 로직을 분리하여 재사용 가능하게 만듦
 */

import { useState } from "react";

export type ApiType = "graph" | "statescheme" | "reducer" | "caching" | "conditional-edge" | "send-api" | "command";

interface ApiResponse {
    success: boolean;
    result?: {
        hello?: string;
        isProcessed?: boolean;
        bye?: string;
        messages?: string[];
        time?: string;
        path?: string;
        message?: string;
        tasks?: string[];
        results?: string[];
        finalResult?: string;
        text?: string;
        approved?: boolean;
    };
    interrupted?: boolean;
    interruptData?: {
        question?: string;
        text?: string;
        options?: string[];
    };
    error?: string;
    message?: string;
    threadId?: string;
}

interface UseLangGraphApiReturn {
    isLoading: boolean;
    callApi: (content: string, apiType: ApiType) => Promise<ApiResponse>;
}

/**
 * LangGraph API를 호출하는 커스텀 훅
 */
export function useLangGraphApi(): UseLangGraphApiReturn {
    const [isLoading, setIsLoading] = useState(false);
    const [commandThreadId, setCommandThreadId] = useState<string | null>(null);

    const callApi = async (content: string, apiType: ApiType): Promise<ApiResponse> => {
        setIsLoading(true);

        try {
            let apiEndpoint: string;
            let requestBody: Record<string, unknown>;

            if (apiType === "graph") {
                apiEndpoint = "/api/graph";
                requestBody = { hello: content };
            } else if (apiType === "statescheme") {
                apiEndpoint = "/api/statescheme";
                requestBody = { hello: content };
            } else if (apiType === "reducer") {
                apiEndpoint = "/api/reducer";
                requestBody = { messages: [content] };
            } else if (apiType === "caching") {
                apiEndpoint = "/api/caching";
                requestBody = {}; // 빈 객체 (time은 선택적)
            } else if (apiType === "conditional-edge") {
                // conditional-edge
                // 입력값이 "path_a" 또는 "path_b"인지 확인
                const path = content.toLowerCase().includes("path_b") ? "path_b" : "path_a";
                apiEndpoint = "/api/conditional-edge";
                requestBody = { path };
            } else if (apiType === "send-api") {
                // send-api
                // 입력값을 쉼표로 분리하여 tasks 배열 생성
                const tasks = content.trim() 
                    ? content.split(",").map(t => t.trim()).filter(t => t.length > 0)
                    : undefined; // 빈 입력이면 undefined (orchestrator가 기본값 생성)
                apiEndpoint = "/api/send-api";
                requestBody = tasks ? { tasks } : {};
            } else {
                // command
                // 입력값이 "승인", "거부" 등이면 resume, 아니면 초기 실행
                const lowerContent = content.toLowerCase().trim();
                if ((lowerContent === "승인" || lowerContent === "거부" || lowerContent === "yes" || lowerContent === "no") && commandThreadId) {
                    apiEndpoint = "/api/command";
                    requestBody = { resume: content, threadId: commandThreadId };
                } else {
                    apiEndpoint = "/api/command";
                    requestBody = { text: content };
                }
            }

            console.log(`Calling ${apiEndpoint} with:`, requestBody);

            const response = await fetch(apiEndpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });

            console.log("API Response status:", response.status);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log("API Response data:", data);

            // command API의 경우 threadId 저장
            if (apiType === "command" && data.threadId) {
                setCommandThreadId(data.threadId);
            }

            return data;
        } catch (error) {
            console.error("API call error:", error);
            return {
                success: false,
                error: error instanceof Error ? error.message : "알 수 없는 오류",
            };
        } finally {
            setIsLoading(false);
        }
    };

    return {
        isLoading,
        callApi,
    };
}

/**
 * API 응답을 포맷팅하는 유틸리티 함수
 */
export function formatApiResponse(result: ApiResponse["result"], apiType: ApiType): string {
    if (!result) {
        return "결과가 없습니다.";
    }

    if (apiType === "graph") {
        // first-graph 결과
        return `**결과 (first-graph):**\n- hello: ${result.hello}\n- isProcessed: ${result.isProcessed}`;
    } else if (apiType === "statescheme") {
        // statescheme 결과
        return `**결과 (statescheme):**\n- bye: ${result.bye}`;
    } else if (apiType === "reducer") {
        // reducer 결과
        const messagesList = result.messages?.map((msg, idx) => `${idx + 1}. ${msg}`).join("\n") || "없음";
        return `**결과 (reducer):**\n- messages (${result.messages?.length || 0}개):\n${messagesList}`;
    } else if (apiType === "caching") {
        // caching 결과
        return `**결과 (caching):**\n- time: ${result.time}\n\n**참고:**\n- node_two가 캐시되면 동일한 시간이 반환됩니다\n- 현재 버전에서는 cachePolicy가 지원되지 않을 수 있습니다`;
    } else if (apiType === "conditional-edge") {
        // conditional-edge 결과
        const pathInfo = result.path === "path_a" 
            ? "node_one → node_two → node_four"
            : "node_one → node_three → node_four";
        return `**결과 (conditional-edge):**\n- path: ${result.path}\n- 경로: ${pathInfo}\n- message: ${result.message}`;
    } else if (apiType === "send-api") {
        // send-api 결과
        const tasksList = result.tasks?.join(", ") || "없음";
        const resultsList = result.results?.map((r, idx) => `${idx + 1}. ${r}`).join("\n") || "없음";
        return `**결과 (send-api):**\n- tasks (${result.tasks?.length || 0}개): ${tasksList}\n- results (${result.results?.length || 0}개):\n${resultsList}\n- finalResult:\n${result.finalResult || "없음"}`;
    } else {
        // command 결과
        return `**결과 (command):**\n- text: ${result.text}\n- approved: ${result.approved}\n- finalResult: ${result.finalResult || "없음"}`;
    }
}

