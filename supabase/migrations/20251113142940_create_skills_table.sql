-- 0) Ensure timestamp trigger function exists (from 001_init.sql)
-- Uses trigger_set_timestamp() already defined earlier.

-- 1) Ensure skills has the required columns
ALTER TABLE skills
  ADD COLUMN IF NOT EXISTS name text,
  ADD COLUMN IF NOT EXISTS icon_link text,
  ADD COLUMN IF NOT EXISTS color text,
  ADD COLUMN IF NOT EXISTS favorite boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- Ensure name is NOT NULL where possible (will fail only if truly empty)
UPDATE skills SET name = COALESCE(name, 'unknown') WHERE name IS NULL;

-- Add a hex color format check (nullable means app will use default #FFFFFF)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'skills_color_is_hex'
  ) THEN
    ALTER TABLE skills
      ADD CONSTRAINT skills_color_is_hex
      CHECK (color IS NULL OR color ~* '^#([0-9A-F]{6})$');
  END IF;
END$$;

-- Unique index on name (case-sensitive) for fast lookups
CREATE UNIQUE INDEX IF NOT EXISTS idx_skills_name_unique ON skills(name);
-- Helpful index for case-insensitive lookups
CREATE INDEX IF NOT EXISTS idx_skills_lower_name ON skills ((lower(name)));

-- Maintain updated_at
DROP TRIGGER IF EXISTS skills_set_timestamp ON skills;
CREATE TRIGGER skills_set_timestamp
BEFORE UPDATE ON skills
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 2) Junction table: project_skills
CREATE TABLE IF NOT EXISTS project_skills (
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  "order" int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (project_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_project_skills_project_id ON project_skills(project_id);
CREATE INDEX IF NOT EXISTS idx_project_skills_skill_id ON project_skills(skill_id);
CREATE INDEX IF NOT EXISTS idx_project_skills_project_order ON project_skills(project_id, "order");

-- 3) Seed/ensure full skills list exists with devicon icons where available.
-- Note: Some items intentionally have NULL icon_link if no known devicon.
WITH src(name, icon_link) AS (
  VALUES
    ('React',        'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg'),
    ('Supabase',     'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg'),
    ('Hugging Face API', 'https://huggingface.co/datasets/huggingface/brand-assets/resolve/main/hf-logo.svg'),
    ('TypeScript',   'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg'),
    ('Firebase',     'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg'),
    ('Vite',         'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vite/vite-original.svg'),
    ('MirageJS',     'https://avatars.githubusercontent.com/u/47899903?s=200&v=4'),
    ('Node.js',      'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg'),
    ('PostgreSQL',   'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg'),
    ('HTML5',        'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg'),
    ('CSS3',         'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg'),
    ('Git',          'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg'),
    ('AWS',          'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Amazon_Web_Services_Logo.svg/768px-Amazon_Web_Services_Logo.svg.png'),
    ('Python',       'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg'),
    ('Javascript',   'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg'),
    ('Docker',       'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg')
)
, canon AS (
  SELECT CASE WHEN lower(name) = 'typescript' THEN 'TypeScript' ELSE name END AS name, icon_link
  FROM src
)
, matched AS (
  SELECT c.name, c.icon_link, s.id AS sid
  FROM canon c
  LEFT JOIN LATERAL (
    SELECT id FROM skills WHERE lower(name) = lower(c.name) LIMIT 1
  ) s ON TRUE
)
UPDATE skills s
SET
  name = m.name,
  icon_link = COALESCE(m.icon_link, s.icon_link)
FROM matched m
WHERE s.id = m.sid
  AND (s.name IS DISTINCT FROM m.name OR (m.icon_link IS NOT NULL AND s.icon_link IS DISTINCT FROM m.icon_link));

-- Insert any missing skills (redefine CTEs for this statement)
WITH src(name, icon_link) AS (
  VALUES
    ('React',        'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg'),
    ('Supabase',     'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg'),
    ('Hugging Face API', 'https://huggingface.co/datasets/huggingface/brand-assets/resolve/main/hf-logo.svg'),
    ('TypeScript',   'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg'),
    ('Firebase',     'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg'),
    ('Vite',         'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vite/vite-original.svg'),
    ('MirageJS',     'https://avatars.githubusercontent.com/u/47899903?s=200&v=4'),
    ('Node.js',      'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg'),
    ('PostgreSQL',   'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg'),
    ('HTML5',        'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg'),
    ('CSS3',         'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg'),
    ('Git',          'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg'),
    ('AWS',          'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Amazon_Web_Services_Logo.svg/768px-Amazon_Web_Services_Logo.svg.png'),
    ('Python',       'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg'),
    ('Javascript',   'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg'),
    ('Docker',       'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg')
)
, canon AS (
  SELECT CASE WHEN lower(name) = 'typescript' THEN 'TypeScript' ELSE name END AS name, icon_link
  FROM src
)
INSERT INTO skills (name, icon_link)
SELECT c.name, c.icon_link
FROM canon c
LEFT JOIN skills s ON lower(s.name) = lower(c.name)
WHERE s.id IS NULL;

-- 4) Backfill project -> skills relations (handles name aliases; idempotent)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'projects'
      AND column_name = 'technologies'
  ) THEN

    WITH proj AS (
      SELECT id, technologies
      FROM projects
      WHERE technologies IS NOT NULL
        AND jsonb_typeof(technologies) = 'array'
    ),
    raw AS (
      SELECT p.id AS project_id, e.val, e.ord::int AS ord
      FROM proj p
      CROSS JOIN LATERAL jsonb_array_elements(p.technologies) WITH ORDINALITY AS e(val, ord)
    ),
    extracted AS (
      SELECT
        project_id,
        ord,
        CASE
          WHEN jsonb_typeof(val) = 'string' THEN btrim(val::text, '"')
          WHEN jsonb_typeof(val) = 'object' THEN NULLIF(val->>'name', '')
          ELSE NULL
        END AS skill_raw
      FROM raw
    ),
    canon AS (
      SELECT
        project_id,
        ord,
        CASE
          WHEN skill_raw IS NULL THEN NULL
          WHEN lower(skill_raw) = 'typescript' THEN 'TypeScript'
          WHEN lower(skill_raw) = 'javascript' THEN 'JavaScript'
          WHEN lower(skill_raw) = 'css' THEN 'CSS3'
          ELSE skill_raw
        END AS skill_name
      FROM extracted
    ),
    clean AS (
      SELECT project_id, ord, skill_name
      FROM canon
      WHERE skill_name IS NOT NULL AND length(skill_name) > 0
    ),
    -- Ensure any new names found in projects are present in skills
    ins_skills AS (
      INSERT INTO skills (name)
      SELECT DISTINCT c.skill_name
      FROM clean c
      LEFT JOIN skills s ON lower(s.name) = lower(c.skill_name)
      WHERE s.id IS NULL
      RETURNING 1
    )
    INSERT INTO project_skills (project_id, skill_id, "order")
    SELECT c.project_id, s.id, c.ord
    FROM clean c
    JOIN skills s ON lower(s.name) = lower(c.skill_name)
    ON CONFLICT (project_id, skill_id) DO UPDATE
      SET "order" = LEAST(project_skills."order", EXCLUDED."order");
  END IF;
END$$;

-- 5) Optional convenience view
CREATE OR REPLACE VIEW v_projects_with_skills AS
SELECT
  p.*,
  COALESCE(
    (
      SELECT jsonb_agg(
               jsonb_build_object(
                 'id', s.id,
                 'name', s.name,
                 'icon_link', s.icon_link,
                 'color', s.color,
                 'favorite', s.favorite
               )
               ORDER BY ps."order", s.name
             )
      FROM project_skills ps
      JOIN skills s ON s.id = ps.skill_id
      WHERE ps.project_id = p.id
    ),
    '[]'::jsonb
  ) AS skills
FROM projects p;