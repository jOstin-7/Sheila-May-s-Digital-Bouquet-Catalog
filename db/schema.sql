-- Sheila May's Digital Bouquet Catalog: schema v3 (PostgreSQL 12 or newer)
-- Based on the owner's ER diagram (schema v2). Run on a fresh, empty database.
-- Price is text so the owner can type "Sold". There is no availability column.

-- Turns "Baby's breath" into "baby-s-breath". Used for filter links like /catalog?flower=roses
CREATE OR REPLACE FUNCTION slugify(txt TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE AS
$$ SELECT trim(both '-' from lower(regexp_replace(txt, '[^a-zA-Z0-9]+', '-', 'g'))) $$;

CREATE TABLE IF NOT EXISTS Users_table (
  User_ID       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Email         VARCHAR(150) NOT NULL UNIQUE CHECK (Email = lower(Email)),
  Password_Hash VARCHAR(255) NOT NULL,              -- bcrypt hash, never plain text
  Role          VARCHAR(10)  NOT NULL DEFAULT 'florist' CHECK (Role IN ('owner', 'florist'))
);

CREATE TABLE IF NOT EXISTS Flower_Arrangement (
  Arrangement_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Arrangement_Name VARCHAR(150) NOT NULL,
  Description      TEXT,
  Size             VARCHAR(10)  NOT NULL DEFAULT 'Medium' CHECK (Size IN ('Small', 'Medium', 'Large')),
  Price            VARCHAR(20)  NOT NULL
    CHECK (Price ~ '^[0-9]+(\.[0-9]{1,2})?$' OR Price = 'Sold'),   -- a number like 1450, or the word Sold
  -- Numeric copy of Price for filtering and sorting. NULL when Price is 'Sold'.
  Price_Num        NUMERIC GENERATED ALWAYS AS
    (CASE WHEN Price ~ '^[0-9]+(\.[0-9]{1,2})?$' THEN Price::numeric END) STORED,
  Stem_Count       INTEGER CHECK (Stem_Count IS NULL OR Stem_Count > 0)
);

CREATE TABLE IF NOT EXISTS Arrangement_Picture (
  Picture_ID     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Arrangement_ID INTEGER      NOT NULL REFERENCES Flower_Arrangement(Arrangement_ID) ON DELETE CASCADE,
  Image_source   VARCHAR(500) NOT NULL,
  Is_Primary     BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS Analytics (
  Analytics_ID   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Arrangement_ID INTEGER     NOT NULL REFERENCES Flower_Arrangement(Arrangement_ID) ON DELETE CASCADE,
  Event_type     VARCHAR(20) NOT NULL CHECK (Event_type IN ('view', 'card_click', 'contact_click')),
  Time_stamp     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- LOOKUP TABLES
CREATE TABLE IF NOT EXISTS Occasion (
  Occasion_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Occasion_Name VARCHAR(60) NOT NULL UNIQUE,
  Slug          VARCHAR(60) NOT NULL UNIQUE          -- used in /catalog?occasion=<slug>; stays stable when renamed
);
CREATE TABLE IF NOT EXISTS Flower_type (
  Flower_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Flower_Name VARCHAR(60) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS Color (
  Color_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Color_Name VARCHAR(40) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS Category (
  Category_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Category_Name VARCHAR(60) NOT NULL UNIQUE
);

-- "Number of flowers" filter groups (By threes, By sixes, ...). Max_Stems NULL means "and up".
CREATE TABLE IF NOT EXISTS Flower_Count_Group (
  Group_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Group_Name VARCHAR(60) NOT NULL UNIQUE,
  Min_Stems  INTEGER NOT NULL CHECK (Min_Stems > 0),
  Max_Stems  INTEGER CHECK (Max_Stems IS NULL OR Max_Stems >= Min_Stems)
);

-- Shop details shown on the Contact and About pages and in the footer. Always exactly one row.
CREATE TABLE IF NOT EXISTS Shop_Info (
  Shop_ID     SMALLINT PRIMARY KEY DEFAULT 1 CHECK (Shop_ID = 1),
  Description TEXT         NOT NULL DEFAULT '',
  Phone       VARCHAR(60)  NOT NULL DEFAULT '',
  Messenger   VARCHAR(200) NOT NULL DEFAULT '',
  Address     VARCHAR(300) NOT NULL DEFAULT '',
  Store_Hours TEXT         NOT NULL DEFAULT ''
);

-- LINK TABLES (an arrangement can have many of each)
CREATE TABLE IF NOT EXISTS Product_Occasion (
  Arrangement_ID INTEGER NOT NULL REFERENCES Flower_Arrangement(Arrangement_ID) ON DELETE CASCADE,
  Occasion_ID    INTEGER NOT NULL REFERENCES Occasion(Occasion_ID) ON DELETE CASCADE,
  PRIMARY KEY (Arrangement_ID, Occasion_ID)
);
CREATE TABLE IF NOT EXISTS Arrangement_flowers (
  Arrangement_ID INTEGER NOT NULL REFERENCES Flower_Arrangement(Arrangement_ID) ON DELETE CASCADE,
  Flower_ID      INTEGER NOT NULL REFERENCES Flower_type(Flower_ID) ON DELETE CASCADE,
  PRIMARY KEY (Arrangement_ID, Flower_ID)
);
CREATE TABLE IF NOT EXISTS Arrangement_Color (
  Arrangement_ID INTEGER NOT NULL REFERENCES Flower_Arrangement(Arrangement_ID) ON DELETE CASCADE,
  Color_ID       INTEGER NOT NULL REFERENCES Color(Color_ID) ON DELETE CASCADE,
  PRIMARY KEY (Arrangement_ID, Color_ID)
);
CREATE TABLE IF NOT EXISTS Product_Category (
  Arrangement_ID INTEGER NOT NULL REFERENCES Flower_Arrangement(Arrangement_ID) ON DELETE CASCADE,
  Category_ID    INTEGER NOT NULL REFERENCES Category(Category_ID) ON DELETE CASCADE,
  PRIMARY KEY (Arrangement_ID, Category_ID)
);

-- INDEXES for the catalog filters and analytics
CREATE INDEX IF NOT EXISTS idx_pic_arr        ON Arrangement_Picture (Arrangement_ID);
CREATE UNIQUE INDEX IF NOT EXISTS uq_pic_primary ON Arrangement_Picture (Arrangement_ID) WHERE Is_Primary;  -- one main photo each
CREATE INDEX IF NOT EXISTS idx_an_arr_time    ON Analytics (Arrangement_ID, Time_stamp);
CREATE INDEX IF NOT EXISTS idx_an_time        ON Analytics (Time_stamp);
CREATE INDEX IF NOT EXISTS idx_po_occasion    ON Product_Occasion (Occasion_ID);
CREATE INDEX IF NOT EXISTS idx_af_flower      ON Arrangement_flowers (Flower_ID);
CREATE INDEX IF NOT EXISTS idx_ac_color       ON Arrangement_Color (Color_ID);
CREATE INDEX IF NOT EXISTS idx_pc_category    ON Product_Category (Category_ID);
CREATE INDEX IF NOT EXISTS idx_arr_stems      ON Flower_Arrangement (Stem_Count);
CREATE INDEX IF NOT EXISTS idx_arr_price      ON Flower_Arrangement (Price_Num);
