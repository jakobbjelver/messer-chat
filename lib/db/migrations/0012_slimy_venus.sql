CREATE TABLE IF NOT EXISTS "Settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"userId" uuid NOT NULL,
	"instructions" json,
	"academia" json,
	"stats" json,
	"advanced" json
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "Settings" ADD CONSTRAINT "Settings_userId_User_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
