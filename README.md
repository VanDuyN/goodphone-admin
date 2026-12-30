# GoodPhone Admin

The web page the GoodPhone shop is run from: products, orders, returns, customers, discount codes and
reviews. It talks to the GoodPhone backend and uses the same accounts as the Android app. Only
accounts with the `admin` role get in.

The page is in Vietnamese and English. It opens in Vietnamese and remembers a change.

## Run it

You need Node 22.12 or newer and the backend running.

1. In the backend's `.env`, allow this page to call it, then start the backend:

   ```
   CORS_ORIGINS=http://localhost:5173
   ```

   Without this line the browser blocks every request and the page says it cannot reach the server.

2. Make an admin account, in the backend folder. Choose your own password; it is not stored in any
   file.

   ```sh
   npm run build
   read -rs ADMIN_PASSWORD && export ADMIN_PASSWORD
   ADMIN_EMAIL=you@example.com ADMIN_PHONE=0900000000 node dist/create-admin.js
   unset ADMIN_PASSWORD
   ```

3. Here:

   ```sh
   npm ci
   cp .env.example .env
   npm run dev
   ```

   Open http://localhost:5173.

| Variable       | Meaning                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| `VITE_API_URL` | Address of the backend, without `/api/v1`. Read when the page is built. |

It ends up in the files sent to the browser, so never put a secret in a `VITE_` variable.

## Commands

| Command             | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Development server on port 5173      |
| `npm run typecheck` | TypeScript, no output                |
| `npm run lint`      | ESLint and a formatting check        |
| `npm test`          | All tests, against a pretend backend |
| `npm run build`     | Files for a web server, in `dist/`   |

## Screens

- **Overview**: work that is waiting, low stock, sales over a period.
- **Products**: search, filter, add, edit, hide, main and extra pictures, change history, delete.
- **Orders**: search, filter, CSV; move an order forward, cancel with a reason, correct the delivery
  details, accept or refuse a return and refund it.
- **Customers**: search, details with orders, block and unblock.
- **Discount codes**: add, change the limits, switch on and off. The backend does not delete codes.
- **Reviews**: reply, delete.

## Putting it on a server

`dist/` is static files. The server must answer every unknown path with `index.html`, or reloading
`/orders` gives a 404. Add the page's address to the backend's `CORS_ORIGINS`.

How the code is laid out, and why: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Look and feel:
[DESIGN.md](DESIGN.md).
