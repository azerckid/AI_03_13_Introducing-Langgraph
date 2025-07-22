import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, DiamondIcon, SentIcon } from "@hugeicons/core-free-icons";
import { cn } from "~/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSend,
  disabled = false,
  placeholder = "Ask anything",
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
    <div className="bg-background p-4">
      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
        <label className="block text-sm font-medium text-foreground mb-2">
          Prompt Form
        </label>
        <div className="relative rounded-lg border-2 border-dashed border-border bg-background p-4">
          <div className="relative">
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
              className="min-h-[120px] max-h-[300px] resize-none border-0 bg-transparent p-0 text-base focus-visible:ring-0 focus-visible:ring-offset-0"
              rows={4}
            />
            <div className="absolute bottom-0 left-0 flex items-center gap-2">
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Add attachment"
              >
                <HugeiconsIcon icon={Add01Icon} size={20} />
              </button>
            </div>
            <div className="absolute bottom-0 right-0 flex items-center gap-2">
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Options"
              >
                <HugeiconsIcon icon={DiamondIcon} size={20} />
              </button>
              <Button
                type="submit"
                disabled={!message.trim() || disabled}
                size="icon"
                className={cn(
                  "h-8 w-8 rounded-full bg-foreground text-background hover:bg-foreground/90",
                  !message.trim() && "opacity-50"
                )}
              >
                <HugeiconsIcon icon={SentIcon} size={16} />
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

