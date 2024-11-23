DO $$ BEGIN
 CREATE TYPE "public"."user_role_enum" AS ENUM('admin', 'moderator', 'regular');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "User" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "User" ADD COLUMN "role" "user_role_enum";