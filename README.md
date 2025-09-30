# MesserChat

A multi-model AI chat workspace built with Next.js, the Vercel AI SDK, and PostgreSQL.

MesserChat started in November 2024 as a customization of the Vercel AI Chatbot template and grew into a complete chat application: multiple model providers, streaming conversations, knowledge bases with retrieval-augmented generation, web tools, usage analytics, and sharing.

![Model catalog with benchmark data](public/docs/models.webp)

## Features

- **Multi-provider model catalog** — OpenAI, Anthropic, Google, xAI, DeepSeek, Groq, Qwen, and Perplexity models through the AI SDK and OpenRouter, with context window, pricing, and LiveBench / Chatbot Arena metadata (`lib/ai/models.ts`).
- **Streaming chat** — persistent chat history, regenerate and edit messages, message voting, search, pinned chats, incognito chats, and a model picker with per-model capabilities.
- **Knowledge bases (RAG)** — upload PDFs and plain-text files, chunk and embed them, and retrieve relevant context during conversations. Retrieval sensitivity is adjustable, and answers include source attribution.
- **AI tools** — web search (Bing), page browsing, Wikipedia lookup, and a math evaluator, plus provider-side search grounding where supported.
- **Multimodal input** — image and PDF attachments, draft voice input, drag and drop, keyboard shortcuts, and PWA support.
- **Personalization** — custom instructions, academic reference styles (APA, Harvard, MLA, IEEE, or a custom PDF guide), model parameters, and special modes: Coder, Editor, Focus, Incognito, and Natural.
- **Sharing** — share any chat through a permanent read-only link and manage shared links from settings.
- **Usage and administration** — token and cost tracking, response times, activity heatmap, an admin area for user management and aggregate statistics, and a model benchmark updater (`pnpm ai:models`).

| Knowledge bases | Model info | Settings |
| --- | --- | --- |
| ![Knowledge bases](public/docs/knowledge-bases.webp) | ![Message info](public/docs/info.webp) | ![Settings](public/docs/settings.webp) |

## Tech stack

- Next.js 15 (App Router), React 19, TypeScript
- Vercel AI SDK 4 with OpenRouter and provider SDKs
- PostgreSQL with Drizzle ORM and drizzle-kit migrations
- NextAuth v5 (credentials) and role-based admin access
- Tailwind CSS, shadcn/ui, Radix UI, Biome and ESLint
- Vercel Blob for file storage
- pnpm

## Getting started

### Prerequisites

- Node.js 20+
- pnpm
- A PostgreSQL database

### Setup

```bash
pnpm install
cp .env.example .env.local
# Fill in the values in .env.local, then create the tables:
pnpm db:push
pnpm dev
```

Open http://localhost:3000. Create an account on the sign-in page; the first user can be promoted to an admin role in the database if you want access to `/admin`.

### Environment variables

See [`.env.example`](.env.example). Required variables are `POSTGRES_URL` and `AUTH_SECRET` (generate one with `openssl rand -base64 32`). Provider keys are only needed for the providers and tools you enable; most models are routed through `OPENROUTER_API_KEY`.

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server with Turbopack |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint and Biome |
| `pnpm db:push` | Push the Drizzle schema to the database |
| `pnpm db:generate` / `pnpm db:migrate` | Generate and apply migrations |
| `pnpm ai:models` | Refresh model metadata from benchmark sources |

## Project structure

```
app/            App Router pages, server actions, and API route handlers
components/     Chat interface, settings, knowledge bases, sharing, UI primitives
lib/ai/         Provider wiring, prompts, and RAG middleware
lib/db/         Drizzle schema, queries, and migrations
lib/scripts/    Model benchmark updater
public/docs/    In-app guide and documentation screenshots
types/          Shared TypeScript types and settings schema
```

## Acknowledgements

Scaffolded from the [Vercel AI Chatbot](https://github.com/vercel/ai-chatbot) template in November 2024. Licensed under Apache-2.0 (see [LICENSE](LICENSE)).
