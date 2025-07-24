import { useState } from "react";
import { ChatSidebar } from "~/components/chat-sidebar";
import { ChatMessage } from "~/components/chat-message";
import { ChatInput } from "~/components/chat-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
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
  const [isLoading, setIsLoading] = useState(false);
  const [selectedApi, setSelectedApi] = useState<"graph" | "statescheme">("graph");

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

    setIsLoading(true);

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
    try {
      const apiEndpoint = selectedApi === "graph" ? "/api/graph" : "/api/statescheme";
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

      if (data.success && data.result) {
        const result = data.result;
        let contentText = "";

        if (selectedApi === "graph") {
          // first-graph 결과
          contentText = `**결과 (first-graph):**\n- hello: ${result.hello}\n- isProcessed: ${result.isProcessed}`;
        } else {
          // statescheme 결과
          contentText = `**결과 (statescheme):**\n- bye: ${result.bye}`;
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
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `네트워크 오류: ${error instanceof Error ? error.message : "알 수 없는 오류"}`,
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
    } finally {
      setIsLoading(false);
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
                    onValueChange={(value: "graph" | "statescheme" | null) => {
                      if (value) setSelectedApi(value);
                    }}
                    disabled={isLoading}
                  >
                    <SelectTrigger className="w-[200px]">
                      <SelectValue>
                        {selectedApi === "graph" ? "First Graph" : "State Schema"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="graph">First Graph</SelectItem>
                      <SelectItem value="statescheme">State Schema</SelectItem>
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

