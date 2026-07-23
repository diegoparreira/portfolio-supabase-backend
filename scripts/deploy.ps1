# Portfolio Backend Deployment Script
# This script automates the deployment process to Supabase

param(
    [Parameter(Mandatory=$true)]
    [string]$ProjectRef,
    
    [Parameter(Mandatory=$true)]
    [string]$ServiceRoleKey,
    
    [Parameter(Mandatory=$false)]
    [switch]$FullReset,
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipMediaUpload
)

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting deployment process..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Link to project
Write-Host "📡 Linking to Supabase project: $ProjectRef" -ForegroundColor Yellow
try {
    supabase link --project-ref $ProjectRef
    Write-Host "✅ Project linked successfully" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to link project. Make sure you have the correct project-ref and database password." -ForegroundColor Red
    exit 1
}

# Step 2: Handle database migrations
Write-Host ""
if ($FullReset) {
    Write-Host "⚠️  WARNING: Full reset will DELETE all existing data!" -ForegroundColor Red
    $confirm = Read-Host "Type 'YES' to confirm full database reset"
    if ($confirm -ne "YES") {
        Write-Host "❌ Deployment cancelled" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "🔄 Resetting remote database with migrations and seeds..." -ForegroundColor Yellow
    supabase db reset --linked
    Write-Host "✅ Database reset complete" -ForegroundColor Green
} else {
    Write-Host "📤 Pushing new database migrations..." -ForegroundColor Yellow
    supabase db push
    Write-Host "✅ Migrations pushed successfully" -ForegroundColor Green
}

# Step 3: Deploy Edge Functions
Write-Host ""
Write-Host "📦 Deploying Edge Functions..." -ForegroundColor Yellow

$functions = @("health", "get-media", "get-projects")
foreach ($func in $functions) {
    Write-Host "  Deploying $func..." -ForegroundColor Cyan
    try {
        supabase functions deploy $func
        Write-Host "  ✅ $func deployed" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠️  Warning: Failed to deploy $func" -ForegroundColor Yellow
    }
}

# Step 4: Generate TypeScript types
Write-Host ""
Write-Host "📝 Generating TypeScript types from remote database..." -ForegroundColor Yellow
try {
    supabase gen types typescript --linked > supabase/functions/_shared/types/database.types.ts
    Write-Host "✅ Types generated successfully" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Warning: Failed to generate types" -ForegroundColor Yellow
}

# Step 5: Upload media files
if (-not $SkipMediaUpload) {
    Write-Host ""
    Write-Host "📸 Uploading project media files..." -ForegroundColor Yellow
    
    $env:SUPABASE_URL = "https://$ProjectRef.supabase.co"
    $env:SUPABASE_SERVICE_ROLE_KEY = $ServiceRoleKey
    
    try {
        npm run upload:projects
        Write-Host "✅ Media files uploaded successfully" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Warning: Failed to upload media files" -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "⏭️  Skipping media upload (use -SkipMediaUpload:`$false to upload)" -ForegroundColor Cyan
}

# Step 6: Summary
Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "🎉 Deployment Complete!" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""
Write-Host "Your project is deployed at:" -ForegroundColor White
Write-Host "  🌐 API URL: https://$ProjectRef.supabase.co" -ForegroundColor Cyan
Write-Host "  🔧 Dashboard: https://supabase.com/dashboard/project/$ProjectRef" -ForegroundColor Cyan
Write-Host ""
Write-Host "Test your functions:" -ForegroundColor White
Write-Host "  Health:    https://$ProjectRef.supabase.co/functions/v1/health" -ForegroundColor Cyan
Write-Host "  Projects:  https://$ProjectRef.supabase.co/functions/v1/get-projects" -ForegroundColor Cyan
Write-Host "  Media:     https://$ProjectRef.supabase.co/functions/v1/get-media" -ForegroundColor Cyan
Write-Host ""
Write-Host "View logs with:" -ForegroundColor White
Write-Host "  supabase functions logs <function-name> --linked" -ForegroundColor Cyan
Write-Host ""
