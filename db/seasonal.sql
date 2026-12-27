-- The themed seasonal section on the home page. Run once on an existing database:
--   psql -U postgres -d bouquet -f db/seasonal.sql
-- Safe to run again.
CREATE TABLE IF NOT EXISTS Seasonal_Section (
  Section_ID  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Title       VARCHAR(80)  NOT NULL,
  Message     VARCHAR(200) NOT NULL DEFAULT '',
  Theme       VARCHAR(20)  NOT NULL,
  Occasion_ID INTEGER      NOT NULL REFERENCES Occasion(Occasion_ID) ON DELETE CASCADE,
  Starts_On   DATE         NOT NULL,
  Ends_On     DATE         NOT NULL CHECK (Ends_On >= Starts_On),   -- the last day it shows
  Archived_At TIMESTAMPTZ
);
