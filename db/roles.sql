-- Renames the account roles: owner -> admin, florist -> staff.
-- Run once on an existing database:  psql -U postgres -d bouquet -f db/roles.sql
BEGIN;
ALTER TABLE Users_table DROP CONSTRAINT IF EXISTS users_table_role_check;
UPDATE Users_table SET Role = 'admin' WHERE Role = 'owner';
UPDATE Users_table SET Role = 'staff' WHERE Role = 'florist';
ALTER TABLE Users_table ALTER COLUMN Role SET DEFAULT 'staff';
ALTER TABLE Users_table ADD CONSTRAINT users_table_role_check CHECK (Role IN ('admin', 'staff'));
COMMIT;
