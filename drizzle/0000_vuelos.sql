CREATE TABLE pilots (id TEXT PRIMARY KEY, alias TEXT NOT NULL, town TEXT NOT NULL, best INTEGER NOT NULL, height INTEGER NOT NULL, room TEXT NOT NULL, x REAL NOT NULL, z REAL NOT NULL, y REAL NOT NULL, yaw REAL NOT NULL, score INTEGER NOT NULL, seen INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX live_room ON pilots(room,seen);
--> statement-breakpoint
CREATE INDEX leaders ON pilots(best);
