-- Sheila May's Digital Bouquet Catalog: schema v3 (PostgreSQL 12 or newer)
-- Based on the owner's ER diagram (schema v2). Run on a fresh, empty database.
-- Price is text so the owner can type "Sold". There is no availability column.

CREATE TABLE IF NOT EXISTS Users_table (
  User_ID       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Email         VARCHAR(150) NOT NULL UNIQUE CHECK (Email = lower(Email)),
  Password_Hash VARCHAR(255) NOT NULL,              -- bcrypt hash, never plain text
  Role          VARCHAR(10)  NOT NULL DEFAULT 'staff' CHECK (Role IN ('admin', 'staff'))
);

CREATE TABLE IF NOT EXISTS Flower_Arrangement (
  Arrangement_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Arrangement_Name VARCHAR(150) NOT NULL,
  Description      TEXT,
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
  Occasion_Name VARCHAR(60) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS Flower_type (
  Flower_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Flower_Name VARCHAR(60) NOT NULL UNIQUE
);
-- Photos of each flower type, shown in "Choose your kind of flower" on the home page.
CREATE TABLE IF NOT EXISTS Flower_Picture (
  Picture_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Flower_ID    INTEGER      NOT NULL REFERENCES Flower_type(Flower_ID) ON DELETE CASCADE,
  Image_source VARCHAR(500) NOT NULL
);
CREATE TABLE IF NOT EXISTS Color (
  Color_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Color_Name VARCHAR(40) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS Category (
  Category_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Category_Name VARCHAR(60) NOT NULL UNIQUE
);

-- "Number of flowers" filter groups, edited under Filter options. Max_Stems NULL means "and up".
CREATE TABLE IF NOT EXISTS Stem_Count (
  Stem_Count_ID   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Stem_Count_Name VARCHAR(60) NOT NULL UNIQUE,
  Min_Stems       INTEGER NOT NULL CHECK (Min_Stems > 0),
  Max_Stems       INTEGER CHECK (Max_Stems IS NULL OR Max_Stems >= Min_Stems)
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

-- ---------- Archive ----------
-- "Deleting" in the staff pages sets Archived_At. Only an admin can restore or delete for good.
ALTER TABLE Users_table         ADD COLUMN IF NOT EXISTS Archived_At TIMESTAMPTZ;
ALTER TABLE Flower_Arrangement  ADD COLUMN IF NOT EXISTS Archived_At TIMESTAMPTZ;
ALTER TABLE Arrangement_Picture ADD COLUMN IF NOT EXISTS Archived_At TIMESTAMPTZ;
ALTER TABLE Flower_Picture      ADD COLUMN IF NOT EXISTS Archived_At TIMESTAMPTZ;
ALTER TABLE Stem_Count          ADD COLUMN IF NOT EXISTS Archived_At TIMESTAMPTZ;
ALTER TABLE Occasion            ADD COLUMN IF NOT EXISTS Archived_At TIMESTAMPTZ;
ALTER TABLE Flower_type         ADD COLUMN IF NOT EXISTS Archived_At TIMESTAMPTZ;
ALTER TABLE Color               ADD COLUMN IF NOT EXISTS Archived_At TIMESTAMPTZ;
ALTER TABLE Category            ADD COLUMN IF NOT EXISTS Archived_At TIMESTAMPTZ;

-- An archived photo can never be the main photo.
ALTER TABLE Arrangement_Picture DROP CONSTRAINT IF EXISTS chk_pic_archived_not_primary;
ALTER TABLE Arrangement_Picture ADD CONSTRAINT chk_pic_archived_not_primary
  CHECK (NOT (Is_Primary AND Archived_At IS NOT NULL));

-- ---------- Activity log ----------
CREATE TABLE IF NOT EXISTS Activity_Log (
  Log_ID     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  Logged_At  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  User_ID    INTEGER REFERENCES Users_table (User_ID) ON DELETE SET NULL,
  User_Email VARCHAR(150) NOT NULL,          -- kept as text so the line still says who, even if the account is deleted later
  Action     VARCHAR(80)  NOT NULL,
  Details    VARCHAR(300) NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_activity_time ON Activity_Log (Logged_At DESC, Log_ID DESC);

-- The themed seasonal section on the home page.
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

-- The scrolling announcement above the navbar.
CREATE TABLE IF NOT EXISTS Announcement (
  Announcement_ID SMALLINT     PRIMARY KEY DEFAULT 1 CHECK (Announcement_ID = 1),   -- only one row
  Message         VARCHAR(200) NOT NULL DEFAULT '',                                  -- empty hides the bar
  Updated_At      TIMESTAMPTZ  NOT NULL DEFAULT now()
);
