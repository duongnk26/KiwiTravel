-- Museum expansion. Progress is sparse and keyed by stable station IDs.
UPDATE trips SET content = '0.6.0', revision = revision + 1
WHERE content = '0.5.0';
