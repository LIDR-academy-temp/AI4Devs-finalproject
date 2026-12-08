CREATE TABLE "repository_snapshots" (
	"repository_id" uuid NOT NULL,
	"captured_on" date DEFAULT current_date NOT NULL,
	"stars" integer NOT NULL,
	"forks" integer NOT NULL,
	"open_issues" integer NOT NULL,
	CONSTRAINT "repository_snapshots_repository_id_captured_on_pk" PRIMARY KEY("repository_id","captured_on")
);
--> statement-breakpoint
ALTER TABLE "repository_snapshots" ADD CONSTRAINT "repository_snapshots_repository_id_repositories_id_fk" FOREIGN KEY ("repository_id") REFERENCES "public"."repositories"("id") ON DELETE cascade ON UPDATE no action;