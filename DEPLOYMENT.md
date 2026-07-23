# Deployment Guide - Portfolio Backend v2

This guide walks you through deploying your Supabase project from scratch or updating an existing deployment.

## Prerequisites

1. Supabase CLI installed and updated (`supabase --version` should be 2.54.11+)
2. Supabase account and project created at https://supabase.com
3. Node.js and npm installed

## Option A: Fresh Deployment (Recommended if you have many changes)

### Step 1: Link to your Supabase project

```powershell
# Find your project ref in Supabase Dashboard > Project Settings > General
supabase link --project-ref YOUR_PROJECT_REF
```

You'll be asked for your database password. This is the password you set when creating the project.

### Step 2: Reset remote database (⚠️ This will DELETE all existing data!)

```powershell
# This pushes your local migrations and seeds to remote, resetting everything
supabase db reset --linked
```

**Alternative (safer)**: If you want to keep existing data but apply new migrations:

```powershell
# Push only new migrations
supabase db push
```

### Step 3: Deploy Edge Functions

```powershell
# Deploy all functions
supabase functions deploy health
supabase functions deploy get-media
supabase functions deploy get-projects

# Or deploy all at once
supabase functions deploy --no-verify-jwt
```

### Step 4: Create Storage Bucket (if not exists)

```powershell
# You can do this via Supabase Dashboard > Storage
# Or via SQL in the dashboard:
```

```sql
-- Run this in SQL Editor in Supabase Dashboard
INSERT INTO storage.buckets (id, name, public)
VALUES ('projects-media', 'projects-media', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'projects-media' );

CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'projects-media' AND auth.role() = 'authenticated' );
```

### Step 5: Get remote credentials and update .env

```powershell
# Get your project settings from Supabase Dashboard > Project Settings > API
```

Update your `.env` file:

```env
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-from-dashboard
SUPABASE_ANON_KEY=your-anon-key-from-dashboard
```

### Step 6: Upload media files

```powershell
# Set the environment variable and run upload
$env:SUPABASE_URL = "https://YOUR_PROJECT_REF.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY = "your-service-role-key"
npm run upload:projects
```

### Step 7: Verify deployment

1. Check functions are deployed: Supabase Dashboard > Edge Functions
2. Check database tables: Supabase Dashboard > Table Editor
3. Check storage: Supabase Dashboard > Storage > projects-media
4. Test functions:
   - https://YOUR_PROJECT_REF.supabase.co/functions/v1/health
   - https://YOUR_PROJECT_REF.supabase.co/functions/v1/get-projects
   - https://YOUR_PROJECT_REF.supabase.co/functions/v1/get-media

---

## Option B: Incremental Update (for minor changes)

### Step 1: Link to project (if not already linked)

```powershell
supabase link --project-ref YOUR_PROJECT_REF
```

### Step 2: Push new migrations only

```powershell
# This applies only migrations that don't exist on remote
supabase db push
```

### Step 3: Deploy updated functions

```powershell
# Deploy specific function that changed
supabase functions deploy get-projects

# Or deploy all
supabase functions deploy
```

### Step 4: Update media files (if needed)

```powershell
$env:SUPABASE_URL = "https://YOUR_PROJECT_REF.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY = "your-service-role-key"
npm run upload:projects
```

---

## Quick Commands Reference

```powershell
# Check link status
supabase status

# View remote database status
supabase db remote commit

# Generate TypeScript types from remote
supabase gen types typescript --linked > supabase/functions/_shared/types/database.types.ts

# View function logs
supabase functions logs get-projects --linked

# Download remote schema (backup)
supabase db dump --linked > backup.sql
```

---

## Troubleshooting

### "Invalid JWT" or authentication errors
- Make sure you're using the correct service role key from your remote project
- Check that functions are deployed with correct `verify_jwt` settings in `config.toml`

### Storage upload fails
- Verify storage bucket exists
- Check storage policies allow service role to upload
- Verify CORS settings if accessing from browser

### Migrations fail
- Check migration files are numbered correctly (001_, 002_, etc.)
- Review migration order - they run sequentially
- Use `supabase db reset --linked` for a clean slate (⚠️ deletes data)

### Functions not accessible
- Verify functions are deployed: Dashboard > Edge Functions
- Check function logs: `supabase functions logs <function-name> --linked`
- Test locally first: `supabase functions serve`

---

## Environment Variables Summary

### Local Development
```env
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=<from supabase start output>
SUPABASE_ANON_KEY=<from supabase start output>
```

### Production/Remote
```env
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<from Dashboard > Settings > API > service_role>
SUPABASE_ANON_KEY=<from Dashboard > Settings > API > anon key>
```

---

## Automation Scripts

See `scripts/deploy.ps1` for automated deployment workflow.
