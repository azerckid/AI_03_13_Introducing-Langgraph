import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Chat01Icon,
  Add01Icon,
  Delete01Icon,
  SettingsIcon,
} from "@hugeicons/core-free-icons";

interface Conversation {
  id: string;
  title: string;
  lastMessage?: string;
  timestamp?: string;
}

interface ChatSidebarProps {
  conversations: Conversation[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onDelete?: (id: string) => void;
}

export function ChatSidebar({
  conversations,
  selectedId,
  onSelect,
  onNewChat,
  onDelete,
}: ChatSidebarProps) {
  return (
    <div className="flex h-full w-64 flex-col border-r border-border bg-sidebar">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-sidebar-border p-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onNewChat}
          className="flex-1 justify-start gap-2"
        >
          <HugeiconsIcon icon={Add01Icon} size={16} />
          New Chat
        </Button>
        <Button variant="ghost" size="icon-sm">
          <HugeiconsIcon icon={SettingsIcon} size={16} />
        </Button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-1">
          {conversations.map((conversation) => (
            <div
              key={conversation.id}
              className={cn(
                "group relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                selectedId === conversation.id
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "hover:bg-sidebar-accent/50 text-sidebar-foreground"
              )}
            >
              <button
                onClick={() => onSelect(conversation.id)}
                className="flex flex-1 items-center gap-2 overflow-hidden"
              >
                <HugeiconsIcon icon={Chat01Icon} size={16} className="shrink-0" />
                <div className="min-w-0 flex-1 text-left">
                  <div className="truncate font-medium">
                    {conversation.title}
                  </div>
                  {conversation.lastMessage && (
                    <div className="truncate text-xs text-muted-foreground">
                      {conversation.lastMessage}
                    </div>
                  )}
                </div>
              </button>
              {onDelete && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(conversation.id);
                  }}
                  className="opacity-0 group-hover:opacity-100"
                >
                  <HugeiconsIcon icon={Delete01Icon} size={14} />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

