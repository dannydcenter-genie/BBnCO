# Nexus PMS — Vite + React + Tailwind

This is a small scaffold that contains the `HotelPMS` component you provided.

Quick start (PowerShell):

```powershell
npm install
npm run dev
```

Open http://localhost:5173 in your browser (Vite prints the exact URL).

Notes:
- The main component lives in `src/components/HotelPMS.jsx`.
- Tailwind is configured in `tailwind.config.cjs` and `src/index.css`.
- To change the app, edit `src/App.jsx` and the component files in `src/components/`.
 
Persistence
- Rooms are persisted in `localStorage` under the key `nexus_pms_rooms_v1`.
- Changes in the UI (check-in/check-out/status updates) are saved automatically and survive page reloads.
