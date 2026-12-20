CREATE SCHEMA IF NOT EXISTS walid;
CREATE TABLE IF NOT EXISTS walid.decisions (
  id text PRIMARY KEY CHECK (trim(id) <> ''),
  action text NOT NULL CHECK (trim(action) <> ''),
  confidence text NOT NULL CHECK (confidence IN ('faible','moyenne','elevee')),
  metric text NOT NULL CHECK (trim(metric) <> ''),
  unit text NOT NULL,
  baseline numeric NOT NULL,
  target numeric NOT NULL,
  applied_at timestamptz NOT NULL,
  due_at timestamptz NOT NULL CHECK (due_at > applied_at),
  measured_at timestamptz,
  actual numeric,
  CHECK ((actual IS NULL) = (measured_at IS NULL)),
  CHECK (measured_at >= due_at)
);

-- Mesures comparables à la référence, fournies par le moteur métier.
CREATE TABLE IF NOT EXISTS walid.observations (
  decision_id text REFERENCES walid.decisions(id),
  observed_at timestamptz NOT NULL,
  value numeric NOT NULL,
  PRIMARY KEY (decision_id, observed_at)
);

CREATE OR REPLACE VIEW walid.impact AS
SELECT *, actual - baseline AS delta,
  CASE WHEN baseline <> 0 THEN round(100*(actual-baseline)/abs(baseline),2) END AS percent_change,
  CASE WHEN actual IS NULL THEN NULL
       WHEN target > baseline THEN actual >= target
       WHEN target < baseline THEN actual <= target
       ELSE actual = target END AS reached
FROM walid.decisions;

CREATE OR REPLACE FUNCTION walid.review_due()
RETURNS SETOF walid.impact LANGUAGE sql AS $$
  WITH first_sample AS (
    SELECT DISTINCT ON (d.id) d.id, o.observed_at, o.value
    FROM walid.decisions d JOIN walid.observations o ON o.decision_id = d.id
    WHERE d.actual IS NULL AND o.observed_at BETWEEN d.due_at AND now()
    ORDER BY d.id, o.observed_at
  )
  UPDATE walid.decisions d SET measured_at = s.observed_at, actual = s.value
  FROM first_sample s WHERE d.id = s.id AND d.actual IS NULL;

  SELECT * FROM walid.impact ORDER BY applied_at DESC;
$$;
