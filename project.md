# Global Live Weather & Radar (Build 4)

## Overview
A live weather dashboard hosted on GitHub Pages that fetches real-time conditions, 7-day forecasts, air quality, and precipitation radar through a Supabase Edge Function (`live-data`).

## Architecture
- **Frontend (`index.html`, `style.css`, `app.js`, `config.js`)**: Displays live metrics, interactive radar map, °C/°F switching, dynamic sky themes, and auto-refreshes every 15 minutes (pausing when the tab is hidden).
- **Supabase Edge Function (`live-data`)**: Reads `API_URL` from Supabase Secrets, geocodes any searched city worldwide, fetches weather + air quality data, computes weather warnings and activity recommendations, and returns filtered JSON.
