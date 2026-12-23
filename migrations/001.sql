CREATE TABLE trips(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), content text NOT NULL,
 revision int NOT NULL DEFAULT 1, status text NOT NULL DEFAULT 'waiting' CHECK(status IN ('waiting','active','archived')),
 created timestamptz NOT NULL DEFAULT now(), touched timestamptz NOT NULL DEFAULT now());
CREATE TABLE members(
 trip uuid REFERENCES trips ON DELETE CASCADE, slot text CHECK(slot IN ('p1','p2')),
 profile jsonb NOT NULL, PRIMARY KEY(trip,slot));
CREATE TABLE sessions(
 token text UNIQUE NOT NULL, trip uuid, slot text, expires timestamptz NOT NULL DEFAULT now()+interval '30 days',
 PRIMARY KEY(trip,slot), FOREIGN KEY(trip,slot) REFERENCES members ON DELETE CASCADE);
CREATE TABLE recovery_tokens(
 token text UNIQUE NOT NULL, trip uuid, slot text,
 PRIMARY KEY(trip,slot), FOREIGN KEY(trip,slot) REFERENCES members ON DELETE CASCADE);
CREATE TABLE invites(
 trip uuid PRIMARY KEY REFERENCES trips ON DELETE CASCADE, token text UNIQUE NOT NULL,
 expires timestamptz NOT NULL DEFAULT now()+interval '10 minutes');
CREATE TABLE station_progress(
 trip uuid REFERENCES trips ON DELETE CASCADE, station text, state jsonb NOT NULL,
 PRIMARY KEY(trip,station));
CREATE TABLE player_entries(
 trip uuid, slot text, station text, note text CHECK(length(note)<=1000), rating int CHECK(rating BETWEEN 1 AND 5),
 PRIMARY KEY(trip,slot,station), FOREIGN KEY(trip,slot) REFERENCES members ON DELETE CASCADE);
CREATE TABLE operations(
 trip uuid, slot text, id uuid, digest text NOT NULL, revision int NOT NULL,
 PRIMARY KEY(trip,slot,id), FOREIGN KEY(trip,slot) REFERENCES members ON DELETE CASCADE);
CREATE TABLE rate_limits(key text PRIMARY KEY, hits int NOT NULL, expires timestamptz NOT NULL);
