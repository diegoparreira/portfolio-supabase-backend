-- View that aggregates media rows into a `mediafiles` JSONB array for each project
-- This provides a single-row read model for the frontend while keeping media normalized.

CREATE OR REPLACE VIEW projects_with_media AS
SELECT
  p.*, 
  COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', m.id,
        'type', m.type,
        'bucket', m.bucket,
        'path', m.path,
        'filename', m.filename,
        'mime', m.mime,
        'size', m.size,
        'order', m."order",
        'alt_text', m.alt_text,
        'is_public', m.is_public,
        'public_url', NULL
      ) ORDER BY m."order"
    ) FILTER (WHERE m.id IS NOT NULL), '[]'::jsonb
  ) AS mediafiles
FROM projects p
LEFT JOIN media m ON m.project_id = p.id
GROUP BY p.id;

-- Note: this view still aggregates the legacy `media` table for backward compatibility.
-- When `projects.media_bucket` is set, Edge Functions will prefer listing objects
-- from the storage bucket instead of relying on this table.

-- Note: public_url is set to NULL here because public URL formation depends on your Supabase project
-- URL (https://<project>.supabase.co). Frontend can call `supabase.storage.from(bucket).getPublicUrl(path)`
-- for public assets, or request a signed URL for private assets.
