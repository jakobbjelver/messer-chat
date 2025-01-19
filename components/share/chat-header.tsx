'use client';
import { LanguageModelUsage } from "ai";
import { UsageCard } from "../usage-card";
import { Chat } from "@/lib/db/schema";

export function ShareChatHeader(
  {
    chatTitle,
    usage,
  }: {
    chatTitle: string,
    usage: LanguageModelUsage | null
  }) {

  return (
    <header className="flex sticky top-0 bg-background py-2 items-center px-2 gap-1 md:gap-2">
      <UsageCard
        selectedModelId={undefined}
        usage={usage}
      />
      <p className="absolute left-1/2 -translate-x-1/2 font-semibold">{chatTitle}</p>
    </header>
  )
}
