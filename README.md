# AURELIA — Maison de Parfum

A single-page luxury storefront with a typed Node backend, a Python lead report, and a Java pricing check.
The page (HTML, CSS and JavaScript) lives in one file: `public/index.html`.

## Structure

```
aurelia/
├── public/
│   └── index.html          HTML + CSS + JS, combined
├── server/
│   └── server.ts           TypeScript API and static host
├── analytics/
│   └── leads_report.py     Python signup report
├── java/
│   └── Pricing.java        Bundle pricing check
├── data/
│   └── leads.jsonl         created on first signup
├── package.json
├── tsconfig.json
└── README.md
```

## Run it

```bash
npm install
npm run dev                      # http://localhost:3000
python3 analytics/leads_report.py
java java/Pricing.java 189 145 162
```

For production: `npm run build && npm start`.

## API

| Method | Path          | Result                          |
|--------|---------------|---------------------------------|
| GET    | /api/products | JSON catalog                    |
| POST   | /api/leads    | `{ "email": "..." }` → 201 / 400 |

## Pricing rule

Three or more bottles take 10% off the subtotal. The browser and the Java tool both round half up to the cent.
If the API is unreachable, the page uses its embedded catalog and keeps signups in local storage.

## References

Mozilla Contributors. (n.d.). *Canvas API*. MDN Web Docs. https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API

OpenJS Foundation. (n.d.). *HTTP*. Node.js Documentation. https://nodejs.org/api/http.html

World Wide Web Consortium. (2023). *Web content accessibility guidelines (WCAG) 2.2*. https://www.w3.org/TR/WCAG22/
