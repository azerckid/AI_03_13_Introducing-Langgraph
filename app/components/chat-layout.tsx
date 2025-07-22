import { useState } from "react";
import { ChatSidebar } from "~/components/chat-sidebar";
import { ChatMessage } from "~/components/chat-message";
import { ChatInput } from "~/components/chat-input";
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

  const handleSend = (content: string) => {
    if (!selectedConversation) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date().toLocaleTimeString(),
    };

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `This is a simulated response to: "${content}". In a real implementation, this would be connected to an AI API.`,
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
    }, 500);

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
            <ChatInput onSend={handleSend} />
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

