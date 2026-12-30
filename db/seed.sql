-- Starting filter options and shop details. Safe to run more than once.
-- No arrangements are seeded: add the real ones from the staff area.

INSERT INTO Occasion (Occasion_Name) VALUES
  ('Sympathy and funeral'),
  ('Birthday'),
  ('Anniversary'),
  ('Graduation'),
  ('Valentine''s Day'),
  ('Mother''s Day'),
  ('Wedding'),
  ('Inauguration'),
  ('Ribbon cutting')
ON CONFLICT DO NOTHING;

INSERT INTO Category (Category_Name) VALUES
  ('Bouquet'), ('Standing arrangement'), ('Basket'), ('Funeral wreath'), ('Wedding package'), ('Gift item')
ON CONFLICT DO NOTHING;

INSERT INTO Flower_type (Flower_Name) VALUES
  ('Roses'), ('Sunflowers'), ('Lilies'), ('Carnations'), ('Gerbera'), ('Baby''s breath')
ON CONFLICT DO NOTHING;

INSERT INTO Color (Color_Name) VALUES
  ('Red'), ('Pink'), ('White'), ('Yellow'), ('Purple')
ON CONFLICT DO NOTHING;

-- Only into an empty table, so groups the owner removed do not come back.
INSERT INTO Stem_Count (Stem_Count_Name, Min_Stems, Max_Stems)
SELECT * FROM (VALUES
  ('By threes', 3, 5),
  ('By sixes', 6, 11),
  ('By the dozen and more', 12, NULL::integer)
) AS start_groups
WHERE NOT EXISTS (SELECT 1 FROM Stem_Count);

-- Phone, hours and the shop story are left blank until the owner fills them in under Shop info.
INSERT INTO Shop_Info (Shop_ID, Messenger, Address, Store_Hours) VALUES
  (1, 'facebook.com/FreshBlossomsLaguna', '10405 Lopez Avenue, Batong Malake, Los Baños, Laguna', '9:00 AM – 6:00 PM')
ON CONFLICT DO NOTHING;
