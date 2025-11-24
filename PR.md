# PR: Add persistence, tests, reset UI, and scaffold

Branch: feat/persistence-tests-reset-ui

Summary
-------
This change adds localStorage persistence for the `HotelPMS` room data, a small storage utility, a UI button to reset stored rooms, a Vitest + React Testing Library test suite, and completes the Vite + React + Tailwind scaffold so the project can be run and tested locally.

Why
---
- Make the UI state persistent so changes survive browser reloads.
- Add automated tests to verify persistence and reset behavior.
- Provide a convenient reset in the UI for development and demo purposes.

Files added or modified
-----------------------
- Added: `package.json` (scripts + devDependencies for testing)
- Added: `index.html`, `vite.config.js`, `tailwind.config.cjs`, `postcss.config.cjs`
- Added: `src/main.jsx`, `src/App.jsx`, `src/index.css`
- Added: `src/components/HotelPMS.jsx` (your provided component integrated into the app)
- Added: `src/utils/storage.js` (loadRooms, saveRooms, clearRooms)
- Modified: `src/components/HotelPMS.jsx` (load/save rooms from localStorage, useEffect persistence, Reset Stored Rooms button)
- Added: `src/__tests__/hotelPms.test.jsx` (Vitest tests for persistence and reset)
- Added: `vitest.config.js`, `src/setupTests.js` (testing setup)
- Modified: `README.md` (notes about persistence)
- Added: `.gitignore`

Testing performed
-----------------
- `npm install` — installed dependencies including test libs.
- `npm run build` — Vite production build completed successfully.
- `npm run test` — Vitest executed the test suite; both tests passed locally.

How to run locally (PowerShell)
--------------------------------
1. Install dependencies:

```powershell
npm install
```

2. Start dev server:

```powershell
npm run dev
```

3. Run production build:

```powershell
npm run build
```

4. Run tests:

```powershell
npm run test
```

Manual verification steps
-------------------------
1. Open the app in the browser (Vite prints the URL, usually http://localhost:5173).
2. Click an available room, fill guest name + confirm check-in. Reload the page. The room should remain occupied (persisted).
3. Click "Reset Stored Rooms" button; the app will clear localStorage and re-generate default rooms.

Notes and follow-ups
--------------------
- Vulnerabilities: `npm audit` reports some moderate vulnerabilities in transitive deps. These are not directly introduced by our code; I can run `npm audit fix` or selectively upgrade packages on request.
- Optional improvements:
  - Add a confirmation modal for the Reset action.
  - Extract `generateRooms` to `src/data/rooms.js` for improved testability.
  - Add CI workflow to run `npm run test` and `npm run build` on PRs.

If you want, I can prepare a real Git branch and open a PR on your repository using your local git — tell me the target remote/branch and I can provide the exact git commands to run, or I can generate a patch file you can apply via `git apply`.
