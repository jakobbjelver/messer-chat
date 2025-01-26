'use client';
import { LanguageModelUsage } from "ai";
import { UsageCard } from "../usage-card";
import { Chat } from "@/lib/db/schema";

export function ShareChatHeader(
  {
    chatTitle,
    usage,
    modelId,
  }: {
    chatTitle: string,
    usage: LanguageModelUsage | null,
    modelId: string | undefined
  }) {


  return (
    <header className="flex sticky top-0 bg-background py-2 items-center px-2 gap-1 md:gap-2">
      <UsageCard
        selectedModelId={modelId}
        usage={usage}
      />
      <p className="absolute left-1/2 -translate-x-1/2 font-semibold truncate max-w-xl">{chatTitle}</p>
    </header>
  )
}
