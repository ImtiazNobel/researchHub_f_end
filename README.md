# ResearchHub — Frontend

This is the frontend for ResearchHub, built with [Next.js](https://nextjs.org) (App Router) and Tailwind CSS.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it.

## Project structure

```
frontend/
├── public/                 static assets
├── src/
│   ├── app/
│   │   ├── layout.js        root layout
│   │   ├── page.js          home page (mounts <ResearchHub />)
│   │   └── globals.css      Tailwind entrypoint
│   └── components/
│       └── ResearchHub.jsx  the full app UI (auth, dashboard, directory,
│                             messages, profiles, reviews, recommendations…)
├── jsconfig.json           "@/*" -> "src/*" import alias
├── next.config.mjs
├── postcss.config.mjs
├── tailwind.config.js
└── package.json
```

## Current data layer

`ResearchHub.jsx` currently persists its data (users, messages, saved
supervisors, reviews, recommendations) to the browser's `localStorage` via
the `safeGet` / `safeSet` / `safeList` helpers near the top of the file.
This lets the whole app run standalone with no server.

To connect it to the real backend (the `researchhub` Next.js API in the
`backend/` folder — auth, prisma, `/api/*` routes), replace those three
helpers with calls into `lib/api.js`/`fetch` against the backend's routes,
and swap the simulated Google login for real NextAuth.
