@echo off
cd /d "%~dp0"

echo [1/4] Syncing latest gallery data from GitHub...
git pull origin main --rebase

echo [2/4] Generating sitemap.xml from gallery-data.js...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-sitemap.ps1"

echo [3/4] Staging and committing SEO updates...
git add .
git commit -m "chore(seo): update sitemap.xml and gallery metadata"

echo [4/4] Pushing to GitHub Pages...
git push origin main

echo Done! Site will update in 1-2 minutes.
pause