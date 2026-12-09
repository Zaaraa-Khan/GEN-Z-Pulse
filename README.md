# GEN Z PULSE: deploy with the live Google Trends proxy

Layout (keep exactly):
  index.html      the dashboard (unchanged design)
  api/trends.js   serverless proxy for /api/trends?geo=IN|US

Deploy on Vercel (free):
1. Create a GitHub repo and upload these files (index.html and the api folder).
2. vercel.com -> Add New Project -> import the repo -> Deploy. No settings needed.
3. Open https://YOUR-PROJECT.vercel.app/api/trends?geo=IN
   You should see XML starting with <rss. If so, open the site root and press Refresh.

The page calls /api/trends on its own origin, so CFG.apiBase stays ''.
Future API keys (YouTube, TMDB) go in Vercel Environment Variables, read only in api/*.js.
