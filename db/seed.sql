-- Starting filter options and shop details. Safe to run more than once.
-- No arrangements are seeded: add the real ones from the staff area.

INSERT INTO Occasion (Occasion_Name, Slug) VALUES
  ('Sympathy and funeral', 'sympathy'),
  ('Birthday', 'birthday'),
  ('Anniversary', 'anniversary'),
  ('Graduation', 'graduation'),
  ('Valentine''s Day', 'valentines'),
  ('Mother''s Day', 'mothers-day'),
  ('Wedding', 'wedding'),
  ('Inauguration', 'inauguration'),
  ('Ribbon cutting', 'ribbon-cutting')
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

INSERT INTO Flower_Count_Group (Group_Name, Min_Stems, Max_Stems) VALUES
  ('By threes', 3, 5),
  ('By sixes', 6, 11),
  ('By the dozen and more', 12, NULL)
ON CONFLICT DO NOTHING;

-- Phone, hours and the shop story are left blank until the owner fills them in under Shop info.
INSERT INTO Shop_Info (Shop_ID, Messenger, Address) VALUES
  (1, 'facebook.com/sheilamaysblossoms', '10405 Lopez Avenue, Batong Malake, Los Baños, Laguna')
ON CONFLICT DO NOTHING;
