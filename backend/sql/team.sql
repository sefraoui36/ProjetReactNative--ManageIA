CREATE SCHEMA IF NOT EXISTS walid;
-- Instantanés produits par le système commercial, un par personne et par mois.
CREATE TABLE IF NOT EXISTS walid.team (
  commercial_id text NOT NULL,
  name text NOT NULL,
  month date NOT NULL CHECK (extract(day from month) = 1),
  sales numeric NOT NULL,
  goal numeric CHECK (goal > 0),
  PRIMARY KEY (commercial_id, month)
);
