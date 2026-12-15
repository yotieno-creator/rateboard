# Rateboard

Global FX rates, converter, comparison and history built with React, Vite, Tailwind CSS 4 and Recharts.
Data: [Frankfurter v2](https://frankfurter.dev) (no API key). Daily reference rates, not live trading prices.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Deploy: push to GitHub, import the repo in Vercel (framework preset: Vite). `vercel.json` rewrites all routes to `index.html`.

Notes: latest rates are cached for 1 hour and historic requests indefinitely (memory + sessionStorage); 429/503 responses are retried;
conversions are computed locally from one rates request per base currency. Favourites live in localStorage.
