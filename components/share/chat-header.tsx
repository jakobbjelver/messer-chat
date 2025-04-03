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
    <header className="flex sticky top-0 bg-background py-2 items-center justify-center h-12">
      <div className="absolute left-2 my-auto">
        <UsageCard
          selectedModelId={modelId}
          usage={usage}
        />
      </div>
      <p className="font-semibold truncate ml-14 mr-2 text-center max-w-xl">{chatTitle}</p>
    </header>
  )
}
