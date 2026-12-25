-- "Number of flowers" filter groups, edited by staff under Filter options.
-- Max_Stems empty (NULL) means "and up". Safe to run more than once.
BEGIN;

CREATE TABLE IF NOT EXISTS Stem_Count (
  Stem_Count_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Stem_Count_Name VARCHAR(60) NOT NULL UNIQUE,
  Min_Stems       INTEGER NOT NULL CHECK (Min_Stems > 0),
  Max_Stems       INTEGER CHECK (Max_Stems IS NULL OR Max_Stems >= Min_Stems)
);

-- The three starting groups, added only while the table is empty.
INSERT INTO Stem_Count (Stem_Count_Name, Min_Stems, Max_Stems)
SELECT * FROM (VALUES
  ('By threes', 3, 5),
  ('By sixes', 6, 11),
  ('By the dozen and more', 12, NULL::integer)
) AS start_groups
WHERE NOT EXISTS (SELECT 1 FROM Stem_Count);

COMMIT;
