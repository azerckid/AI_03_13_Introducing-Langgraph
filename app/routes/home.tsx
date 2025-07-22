import type { Route } from "./+types/home";
import { ChatLayout } from "../components/chat-layout";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "ChatGPT - AI Assistant" },
    { name: "description", content: "Chat with AI Assistant" },
  ];
}

export default function Home() {
  return <ChatLayout />;
}
