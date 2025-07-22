import { cn } from "~/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserIcon,
  ChatBotIcon,
} from "@hugeicons/core-free-icons";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex gap-4 px-4 py-6",
        isUser ? "bg-background" : "bg-muted/30"
      )}
    >
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground"
        )}
      >
        {isUser ? (
          <HugeiconsIcon icon={UserIcon} size={16} />
        ) : (
          <HugeiconsIcon icon={ChatBotIcon} size={16} />
        )}
      </div>
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">
            {isUser ? "You" : "Assistant"}
          </span>
          {message.timestamp && (
            <span className="text-xs text-muted-foreground">
              {message.timestamp}
            </span>
          )}
        </div>
        <div className="prose prose-sm max-w-none dark:prose-invert">
          <p className="whitespace-pre-wrap text-foreground">
            {message.content}
          </p>
        </div>
      </div>
    </div>
  );
}

