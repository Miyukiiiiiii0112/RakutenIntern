# Shelter Quest (Web Starter)

A minimal **web-based** prototype for a disaster-preparedness game:
- Map + geolocation (Mapbox GL JS)
- Walk within 50 m of a shelter to unlock a **quiz**
- Earn **points** and **streaks** (saved in `localStorage`)
- Mobile-friendly, deployable to GitHub Pages/Firebase in minutes

## Quick Start
1. Get a free Mapbox token: https://account.mapbox.com/
2. Replace `YOUR_MAPBOX_ACCESS_TOKEN_HERE` in `app.js` with your token.
3. Open `index.html` using a simple local server (VS Code Live Server, `python -m http.server`, etc.).
4. Allow geolocation on your phone and walk near one of the sample coordinates.
5. Click **Start quiz** when within 50 m to earn points.

## Deploy (GitHub Pages)
- Create a new repo and upload these files.
- In GitHub repo settings → Pages → set branch to `main` and folder `/`.
- Your game will be served at `https://<user>.github.io/<repo>/`.

## Customize
- Replace the sample shelters in `app.js` with real coordinates.
- Edit questions in the `quizzes` array.
- Tweak distance threshold (currently 50 m).
- Style in `styles.css`.

## Notes
- This is intentionally simple (no backend). For multi-user leaderboards, add Firebase later.
- Works on modern mobile browsers; be sure to serve over HTTPS for geolocation.
