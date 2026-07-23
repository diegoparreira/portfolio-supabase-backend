# Data Model — portfolio-backend-v2

All tables are in the `public` schema. RLS is enabled on all tables.

---

## site_content

Stores the hero section data, one row per locale.

| Column       | Type        | Notes                                                                                                                   |
| ------------ | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| `id`         | uuid PK     |                                                                                                                         |
| `slug`       | text        | e.g. `"hero"`                                                                                                           |
| `locale`     | text        | `"pt-BR"` or `"en"`                                                                                                     |
| `content`    | jsonb       | `{ header: string, paragraph: string, modal: { title, content } }`                                                      |
| `avatar_url` | text        | **Currently null** — must be set to profile photo public URL                                                            |
| `links`      | jsonb       | **Currently null** — array of `{ id, title, href, icon, external }`. IDs used: `"github"`, `"linkedin"`, `"curriculum"` |
| `updated_at` | timestamptz |                                                                                                                         |

Frontend consumes this as `HeroLanguageContent` type:

```ts
type HeroLanguageContent = {
    content: { header: string; paragraph: string; modal: { title: string; content: string } };
    avatar_url: string;
    links: Array<{ id: string; title: string; href: string; icon?: string; external?: boolean }>;
};
```

**⚠️ Populate with:**

```sql
UPDATE site_content SET
  avatar_url = 'YOUR_PUBLIC_URL',
  links = '[
    {"id":"github","title":"GitHub","href":"https://github.com/diegoparreira","icon":"github","external":true},
    {"id":"linkedin","title":"LinkedIn","href":"https://www.linkedin.com/in/diegoparreira-/","icon":"linkedin","external":true},
    {"id":"curriculum","title":"Currículo","href":"YOUR_CV_URL","icon":"pdf","external":true}
  ]'::jsonb
WHERE slug = 'hero';
```

---

## projects

| Column         | Type        | Notes                                        |
| -------------- | ----------- | -------------------------------------------- |
| `id`           | uuid PK     |                                              |
| `slug`         | text UNIQUE | e.g. `"chef-claude"`, `"van-life"`           |
| `name`         | jsonb       | `{ "pt-BR": "...", "en": "..." }`            |
| `description`  | jsonb       | `{ "pt-BR": "...", "en": "..." }`            |
| `technologies` | text[]      | Display tags (e.g. `["React","TypeScript"]`) |
| `stack`        | text[]      | Internal stack tags                          |
| `github_url`   | text        | nullable                                     |
| `live_url`     | text        | nullable                                     |
| `repo_private` | boolean     |                                              |
| `favorite`     | boolean     |                                              |
| `updated_at`   | timestamptz |                                              |

Returned DTO also includes a computed `thumb` field (from `media` table, `type='thumb'`).

---

## media

| Column       | Type                  | Notes                                              |
| ------------ | --------------------- | -------------------------------------------------- |
| `id`         | uuid PK               |                                                    |
| `project_id` | uuid FK → projects.id |                                                    |
| `bucket`     | text                  | Always `"projects-media"`                          |
| `path`       | text                  | Relative to bucket, e.g. `"chef-claude/thumb.png"` |
| `type`       | text                  | `"thumb"` \| `"screenshot"` \| `"video"`           |
| `mime`       | text                  | nullable (often null)                              |
| `alt_text`   | text                  | nullable                                           |
| `order`      | integer               | Carousel display order                             |
| `created_at` | timestamptz           |                                                    |

`publicUrl` is **not stored** — built at runtime by `buildPublicUrl()` in `media.ts`.

**Storage path rule:** `{project-slug}/{filename}` — no leading `projects/` prefix.

**⚠️ Orphaned records:** Run this once to clean up stale rows from old uploads:

```sql
DELETE FROM media WHERE path LIKE 'projects/%';
```

---

## skills

| Column       | Type        | Notes                                                 |
| ------------ | ----------- | ----------------------------------------------------- |
| `id`         | uuid PK     |                                                       |
| `name`       | text        |                                                       |
| `icon_link`  | text        | Full external URL (devicon CDN, GitHub avatars, etc.) |
| `color`      | text        | Hex color for skill badge background tint             |
| `favorite`   | boolean     | Shown first in list                                   |
| `created_at` | timestamptz |                                                       |

Frontend DTO field: `iconUrl` = `icon_link`.

---

## certifications

| Column              | Type        | Notes                     |
| ------------------- | ----------- | ------------------------- |
| `id`                | uuid PK     |                           |
| `slug`              | text        |                           |
| `name`              | text        |                           |
| `badge_url`         | text        | Full Credly image URL     |
| `certification_url` | text        | Link to verify credential |
| `favorite`          | boolean     |                           |
| `created_at`        | timestamptz |                           |

Frontend DTO fields: `badgeUrl` = `badge_url`, `certificationUrl` = `certification_url`.

---

## project_skills

Join table linking projects to skills.

| Column       | Type                  | Notes                          |
| ------------ | --------------------- | ------------------------------ |
| `project_id` | uuid FK → projects.id |                                |
| `skill_id`   | uuid FK → skills.id   |                                |
| `order`      | integer               | Display order within a project |

---

## RLS Summary

| Table          | Read (anon) | Write (authenticated) | Write (service role) |
| -------------- | ----------- | --------------------- | -------------------- |
| site_content   | ✅          | ✅                    | ✅ bypasses RLS      |
| projects       | ✅          | ✅                    | ✅ bypasses RLS      |
| media          | ✅          | ✅                    | ✅ bypasses RLS      |
| skills         | ✅          | ✅                    | ✅ bypasses RLS      |
| certifications | ✅          | ✅                    | ✅ bypasses RLS      |
| project_skills | ✅          | ✅                    | ✅ bypasses RLS      |
