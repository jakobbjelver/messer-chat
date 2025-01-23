ALTER TABLE "Settings" ADD PRIMARY KEY ("userId");--> statement-breakpoint
ALTER TABLE "Settings" DROP COLUMN IF EXISTS "id";--> statement-breakpoint
ALTER TABLE "Settings" DROP COLUMN IF EXISTS "stats";