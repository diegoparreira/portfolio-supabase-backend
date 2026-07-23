-- ============================================================
-- Enable Row Level Security on all public tables
-- Portfolio is read-only for the public (anon).
-- Authenticated users (admin) can write.
-- Edge functions that need to write must use the service-role
-- client, which bypasses RLS entirely.
-- ============================================================

ALTER TABLE public.certifications    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_skills    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills            ENABLE ROW LEVEL SECURITY;

-- ── certifications ───────────────────────────────────────────
CREATE POLICY "certifications_public_read"
  ON public.certifications FOR SELECT
  USING (true);

CREATE POLICY "certifications_admin_write"
  ON public.certifications FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

-- ── media ────────────────────────────────────────────────────
CREATE POLICY "media_public_read"
  ON public.media FOR SELECT
  USING (true);

CREATE POLICY "media_admin_write"
  ON public.media FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

-- ── project_skills ───────────────────────────────────────────
CREATE POLICY "project_skills_public_read"
  ON public.project_skills FOR SELECT
  USING (true);

CREATE POLICY "project_skills_admin_write"
  ON public.project_skills FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

-- ── projects ─────────────────────────────────────────────────
CREATE POLICY "projects_public_read"
  ON public.projects FOR SELECT
  USING (true);

CREATE POLICY "projects_admin_write"
  ON public.projects FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

-- ── site_content ─────────────────────────────────────────────
CREATE POLICY "site_content_public_read"
  ON public.site_content FOR SELECT
  USING (true);

CREATE POLICY "site_content_admin_write"
  ON public.site_content FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

-- ── skills ───────────────────────────────────────────────────
CREATE POLICY "skills_public_read"
  ON public.skills FOR SELECT
  USING (true);

CREATE POLICY "skills_admin_write"
  ON public.skills FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);
