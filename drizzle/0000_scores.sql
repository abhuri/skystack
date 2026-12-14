CREATE TABLE scores (
 name_key TEXT PRIMARY KEY NOT NULL,
 nickname TEXT NOT NULL,
 owner_hash TEXT NOT NULL,
 floors INTEGER NOT NULL CHECK (floors > 0),
 theme TEXT NOT NULL,
 reached INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX scores_by_height ON scores (floors DESC, reached ASC, name_key ASC);
