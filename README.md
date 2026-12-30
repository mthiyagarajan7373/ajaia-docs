# Ajaia Docs

Lightweight collaborative document editor built with Next.js, TypeScript, Tiptap, Prisma and SQLite.

## Features
- Create, rename, edit, save and reopen documents.
- Rich text: bold, italic, underline, H1/H2, bulleted and numbered lists.
- Import `.txt` and `.md` files (maximum 1 MB) as editable documents.
- Seeded demo users, owner/shared document filters and sharing.
- Server-side access checks for document reads and updates.
- Automated test with Vitest.

## Requirements
Node.js 20.9+ and npm.

## Local setup
```bash
npm install
cp .env.example .env
npx prisma generate
npm run db:push
npm run db:seed
npm run dev
```
Open http://localhost:3000.

## Demo users
Default user: Alex Morgan (`alex@ajaia.demo`).
Share with Sam Rivera (`sam@ajaia.demo`) or Taylor Chen (`taylor@ajaia.demo`).

The demo identity is a cookie. Find IDs using `npx prisma studio`, then in browser devtools:
```js
document.cookie = "ajaia_user=PASTE_USER_ID; path=/";
location.reload();
```
Clear the cookie to return to Alex. This is a demo-only identity mechanism, not production authentication.

## Tests
```bash
npm test
```

## Deployment
SQLite requires a persistent disk. Deploy as a Node service on a host such as Render, mount a disk, and set `DATABASE_URL=file:/var/data/ajaia.db`. Run `npx prisma db push`, `npm run db:seed`, `npm run build`, then `npm start`. Do not deploy this SQLite setup to ephemeral serverless storage. For multi-instance deployment, migrate to managed PostgreSQL.

## Architecture and tradeoffs
Next.js route handlers provide the API and UI in one service. Tiptap JSON preserves formatting. Prisma/SQLite makes local setup simple. Shares are relational and unique per document/user. Shared users can edit; only owners can grant access. Imports are limited to `.txt`/`.md`; no DOCX, live co-editing, role levels, share revocation or version history. Autosave is debounced.

## Next improvements
Real authentication, viewer/editor roles and share revocation, then Yjs/WebSocket collaboration and conflict-safe persistence.