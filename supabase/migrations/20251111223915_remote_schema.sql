drop extension if exists "pg_net";

alter table "public"."site_content" add column if not exists "avatar_url" text default 'https://tcwcumjdknamaoqejcfr.supabase.co/storage/v1/object/public/avatar/profile.jpg'::text;


