-- Tu Duc expansion (+3 stations, 3x4). Progress is sparse and keyed by stable station IDs.
UPDATE trips SET content = '0.7.0', revision = revision + 1
WHERE content = '0.6.0';
