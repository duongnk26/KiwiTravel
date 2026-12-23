CREATE TABLE photos (
 trip uuid, slot text, station text NOT NULL, id uuid NOT NULL,
 deleted boolean NOT NULL DEFAULT false,
 PRIMARY KEY(trip,slot,id),
 FOREIGN KEY(trip,slot) REFERENCES members ON DELETE CASCADE
);
CREATE UNIQUE INDEX photo_pin ON photos(trip,slot,station) WHERE NOT deleted;
