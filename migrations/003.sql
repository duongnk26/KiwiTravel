ALTER TABLE trips ADD COLUMN start_date date;
ALTER TABLE photos ADD COLUMN visit_day smallint CHECK (visit_day BETWEEN 1 AND 4);
