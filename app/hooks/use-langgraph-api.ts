/**
 * LangGraph API 호출 커스텀 훅
 * API 요청 로직을 분리하여 재사용 가능하게 만듦
 */

import { useState } from "react";

export type ApiType = "graph" | "statescheme";

interface ApiResponse {
    success: boolean;
    result?: {
        hello?: string;
        isProcessed?: boolean;
        bye?: string;
    };
    error?: string;
    message?: string;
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

    const callApi = async (content: string, apiType: ApiType): Promise<ApiResponse> => {
        setIsLoading(true);

        try {
            const apiEndpoint = apiType === "graph" ? "/api/graph" : "/api/statescheme";
            console.log(`Calling ${apiEndpoint} with:`, { hello: content });

            const response = await fetch(apiEndpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    hello: content,
                }),
            });

            console.log("API Response status:", response.status);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log("API Response data:", data);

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
    } else {
        // statescheme 결과
        return `**결과 (statescheme):**\n- bye: ${result.bye}`;
    }
}

