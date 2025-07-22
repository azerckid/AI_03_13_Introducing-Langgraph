import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { HugeiconsIcon } from "@hugeicons/react";
import { SentIcon } from "@hugeicons/core-free-icons";
import { cn } from "~/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSend,
  disabled = false,
  placeholder = "Message ChatGPT...",
}: ChatInputProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage("");
    }
  };

  return (
    <div className="border-t border-border bg-background p-4">
      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
        <div className="relative flex items-end gap-2">
          <div className="relative flex-1">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={placeholder}
              disabled={disabled}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              className="min-h-[52px] max-h-[200px] resize-none pr-12"
              rows={1}
            />
            <div className="absolute bottom-2 right-2 flex items-center gap-1">
              <span className="text-xs text-muted-foreground">
                {message.length > 0 && `${message.length} chars`}
              </span>
            </div>
          </div>
          <Button
            type="submit"
            disabled={!message.trim() || disabled}
            size="icon"
            className={cn(
              "h-[52px] w-[52px] shrink-0",
              !message.trim() && "opacity-50"
            )}
          >
            <HugeiconsIcon icon={SentIcon} size={20} />
          </Button>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          ChatGPT can make mistakes. Check important info.
        </p>
      </form>
    </div>
  );
}

