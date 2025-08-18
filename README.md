# MechMoney — Engineering × Investing (React + Vite + Tailwind)

A tiny, fast site with engineering tools, cheat sheets, and investing calculators.

## Run locally
```bash
npm install
npm run dev
```
Open the URL shown by Vite.

## Deploy on Vercel
1. Push this folder to a new GitHub repo.
2. On Vercel: **New Project → Import Git Repository**.
3. Settings will auto-detect Vite.
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Deploy.

## Notes
- No environment variables needed.
- Tailwind is preconfigured.
- Replace/expand calculators in `src/App.jsx`.
