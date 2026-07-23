-- Initial schema for portfolio-backend-v2
-- Uses pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name jsonb,
  description jsonb,
  technologies jsonb,
  stack jsonb,
  github_url text,
  live_url text,
  repo_private boolean DEFAULT false,
  favorite boolean DEFAULT false,
  type text,
  roles jsonb,
  features jsonb,
  results jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Media table (stores storage references, not public urls)
CREATE TABLE IF NOT EXISTS media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  bucket text NOT NULL,
  path text NOT NULL,
  filename text,
  mime text,
  size bigint,
  type text,
  "order" int DEFAULT 0,
  alt_text text,
  is_public boolean DEFAULT true,
  meta jsonb,
  created_at timestamptz DEFAULT now(),
  UNIQUE (bucket, path)
);

CREATE INDEX IF NOT EXISTS idx_media_project_id ON media(project_id);

-- Certifications
CREATE TABLE IF NOT EXISTS certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text,
  badge_url text,
  certification_url text,
  favorite boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Skills
CREATE TABLE IF NOT EXISTS skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  icon_url text,
  favorite boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Site content (hero, etc.)
CREATE TABLE IF NOT EXISTS site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  locale text NOT NULL,
  content jsonb,
  avatar_url text,
  links jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (slug, locale)
);

-- trigger function to update updated_at
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers: DROP if exists, then create (Postgres does not support IF NOT EXISTS on CREATE TRIGGER)
DROP TRIGGER IF EXISTS projects_set_timestamp ON projects;
CREATE TRIGGER projects_set_timestamp
BEFORE UPDATE ON projects
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

DROP TRIGGER IF EXISTS site_content_set_timestamp ON site_content;
CREATE TRIGGER site_content_set_timestamp
BEFORE UPDATE ON site_content
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- Useful indexes
CREATE INDEX IF NOT EXISTS idx_projects_favorite ON projects(favorite);
CREATE INDEX IF NOT EXISTS idx_projects_type ON projects(type);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at);
