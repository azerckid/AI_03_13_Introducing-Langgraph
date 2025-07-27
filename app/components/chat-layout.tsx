import { useState } from "react";
import { ChatSidebar } from "~/components/chat-sidebar";
import { ChatMessage } from "~/components/chat-message";
import { ChatInput } from "~/components/chat-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { useLangGraphApi, formatApiResponse, type ApiType } from "~/hooks/use-langgraph-api";
import { cn } from "~/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  lastMessage?: string;
  timestamp?: string;
}

interface ChatLayoutProps {
  initialConversations?: Conversation[];
}

export function ChatLayout({ initialConversations = [] }: ChatLayoutProps) {
  const [conversations, setConversations] = useState<Conversation[]>(
    initialConversations.length > 0
      ? initialConversations
      : [
        {
          id: "1",
          title: "New Conversation",
          messages: [],
        },
      ]
  );
  const [selectedId, setSelectedId] = useState<string>(
    conversations[0]?.id || "1"
  );
  const [selectedApi, setSelectedApi] = useState<ApiType>("graph");
  const { isLoading, callApi } = useLangGraphApi();

  const selectedConversation = conversations.find((c) => c.id === selectedId);

  const handleNewChat = () => {
    const newId = Date.now().toString();
    const newConversation: Conversation = {
      id: newId,
      title: "New Conversation",
      messages: [],
    };
    setConversations([newConversation, ...conversations]);
    setSelectedId(newId);
  };

  const handleSelect = (id: string) => {
    setSelectedId(id);
  };

  const handleDelete = (id: string) => {
    setConversations(conversations.filter((c) => c.id !== id));
    if (selectedId === id) {
      const remaining = conversations.filter((c) => c.id !== id);
      setSelectedId(remaining[0]?.id || "");
    }
  };

  const handleSend = async (content: string) => {
    if (!selectedConversation || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date().toLocaleTimeString(),
    };

    // Add user message immediately
    setConversations(
      conversations.map((conv) => {
        if (conv.id === selectedId) {
          return {
            ...conv,
            messages: [...conv.messages, userMessage],
            title:
              conv.title === "New Conversation"
                ? content.slice(0, 50)
                : conv.title,
          };
        }
        return conv;
      })
    );

    // Call LangGraph API
    const data = await callApi(content, selectedApi);

    if (data.success) {
      let contentText: string;

      // Command API의 interrupt 처리
      if (selectedApi === "command" && data.interrupted) {
        const interruptInfo = data.interruptData || {};
        contentText = `**인터럽트 발생**\n\n${interruptInfo.question || "승인하시겠습니까?"}\n\n- 텍스트: ${interruptInfo.text || data.result?.text || "없음"}\n- 옵션: ${interruptInfo.options?.join(", ") || "승인, 거부"}\n\n*"승인" 또는 "거부"를 입력하여 계속하세요.*`;
      } else if (data.result) {
        contentText = formatApiResponse(data.result, selectedApi);
      } else {
        contentText = data.message || "결과가 없습니다.";
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: contentText,
        timestamp: new Date().toLocaleTimeString(),
      };

      setConversations(
        conversations.map((conv) => {
          if (conv.id === selectedId) {
            const updatedMessages = [...conv.messages, userMessage, aiMessage];
            return {
              ...conv,
              messages: updatedMessages,
              title:
                conv.title === "New Conversation"
                  ? content.slice(0, 50)
                  : conv.title,
              lastMessage: aiMessage.content.slice(0, 50),
            };
          }
          return conv;
        })
      );
    } else {
      // Error handling
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `오류 발생: ${data.error || "알 수 없는 오류"}`,
        timestamp: new Date().toLocaleTimeString(),
      };

      setConversations(
        conversations.map((conv) => {
          if (conv.id === selectedId) {
            return {
              ...conv,
              messages: [...conv.messages, userMessage, errorMessage],
            };
          }
          return conv;
        })
      );
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <ChatSidebar
        conversations={conversations.map((c) => ({
          id: c.id,
          title: c.title,
          lastMessage: c.lastMessage,
          timestamp: c.timestamp,
        }))}
        selectedId={selectedId}
        onSelect={handleSelect}
        onNewChat={handleNewChat}
        onDelete={handleDelete}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        {selectedConversation ? (
          <>
            <div className="flex-1 overflow-y-auto">
              {selectedConversation.messages.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <div className="text-center space-y-4 max-w-2xl px-4">
                    <h1 className="text-4xl font-semibold">
                      How can I help you today?
                    </h1>
                    <p className="text-muted-foreground">
                      Start a conversation by typing a message below.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-3xl">
                  {selectedConversation.messages.map((message) => (
                    <ChatMessage key={message.id} message={message} />
                  ))}
                </div>
              )}
            </div>
            <div className="bg-background border-t">
              <div className="mx-auto max-w-3xl p-4">
                <div className="flex items-center gap-4 mb-2">
                  <label className="text-sm font-medium text-foreground">
                    API 선택:
                  </label>
                  <Select
                    value={selectedApi}
                    onValueChange={(value: ApiType | null) => {
                      if (value) setSelectedApi(value);
                    }}
                    disabled={isLoading}
                  >
                    <SelectTrigger className="w-[200px]">
                      <SelectValue>
                        {selectedApi === "graph"
                          ? "First Graph"
                          : selectedApi === "statescheme"
                            ? "State Schema"
                            : selectedApi === "reducer"
                              ? "Reducer"
                              : selectedApi === "caching"
                                ? "Caching"
                                : selectedApi === "conditional-edge"
                                  ? "Conditional Edge"
                                  : selectedApi === "send-api"
                                    ? "Send API"
                                    : "Command"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="graph">First Graph</SelectItem>
                      <SelectItem value="statescheme">State Schema</SelectItem>
                      <SelectItem value="reducer">Reducer</SelectItem>
                      <SelectItem value="caching">Caching</SelectItem>
                      <SelectItem value="conditional-edge">Conditional Edge</SelectItem>
                      <SelectItem value="send-api">Send API</SelectItem>
                      <SelectItem value="command">Command</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <ChatInput onSend={handleSend} disabled={isLoading} />
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-muted-foreground">
              Select a conversation or create a new one
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

