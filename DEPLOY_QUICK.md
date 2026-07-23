# Quick Deployment Commands

## 🚀 Automated Deployment (Recommended)

### Full Reset (deletes all data, fresh start)

```powershell
.\scripts\deploy.ps1 -ProjectRef "your-project-ref" -ServiceRoleKey "your-service-role-key" -FullReset
```

### Incremental Update (keeps existing data)

```powershell
.\scripts\deploy.ps1 -ProjectRef "your-project-ref" -ServiceRoleKey "your-service-role-key"
```

### Deploy without media upload

```powershell
.\scripts\deploy.ps1 -ProjectRef "your-project-ref" -ServiceRoleKey "your-service-role-key" -SkipMediaUpload
```

---

## 📋 Manual Step-by-Step

### 1. Link to your project

```powershell
supabase link --project-ref YOUR_PROJECT_REF
```

### 2. Deploy database (choose one)

**Option A: Full reset** (⚠️ deletes all data)

```powershell
supabase db reset --linked
```

**Option B: Push migrations only** (keeps data)

```powershell
supabase db push
```

### 3. Setup storage (run SQL in dashboard)

```powershell
# Copy content from supabase/setup_storage.sql
# Paste in Supabase Dashboard > SQL Editor > Run
```

### 4. Deploy functions

```powershell
supabase functions deploy health
supabase functions deploy get-media
supabase functions deploy get-projects
```

### 5. Upload media

```powershell
$env:SUPABASE_URL = "https://YOUR_PROJECT_REF.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY = "your-service-role-key"
npm run upload:projects
```

### 6. Generate types (optional)

```powershell
npm run gen:types
```

---

## 🔍 Useful Commands

### View logs

```powershell
npm run logs:projects
npm run logs:media
npm run logs:health
```

### Check status

```powershell
supabase status
supabase db remote commit
```

### Test functions

```powershell
# Health check
curl https://YOUR_PROJECT_REF.supabase.co/functions/v1/health

# Get projects
curl https://YOUR_PROJECT_REF.supabase.co/functions/v1/get-projects

# Get media
curl https://YOUR_PROJECT_REF.supabase.co/functions/v1/get-media
```

---

## 📝 Where to find credentials

1. **Project Ref**: Supabase Dashboard > Project Settings > General > Reference ID
2. **Service Role Key**: Supabase Dashboard > Project Settings > API > service_role (secret)
3. **Anon Key**: Supabase Dashboard > Project Settings > API > anon (public)
4. **Database Password**: The password you set when creating the project

---

## ⚠️ Important Notes

-   **Service Role Key** is SECRET - never commit to git or expose in frontend
-   **Anon Key** is public - safe to use in frontend code
-   Always test locally with `supabase start` before deploying
-   Use `supabase db reset --linked` carefully - it DELETES ALL DATA
-   Storage policies are set by `setup_storage.sql` - run it once after deployment
