-- The activity log. Run once on an existing database:  psql -U postgres -d bouquet -f db/activity.sql
-- (npm run db:init also creates it.) Safe to run again.
CREATE TABLE IF NOT EXISTS Activity_Log (
  Log_ID     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Logged_At  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  User_ID    INTEGER REFERENCES Users_table (User_ID) ON DELETE SET NULL,
  User_Email VARCHAR(150) NOT NULL,          -- kept as text so the line still says who, even if the account is deleted later
  Action     VARCHAR(80)  NOT NULL,
  Details    VARCHAR(300) NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_activity_time ON Activity_Log (Logged_At DESC, Log_ID DESC);
