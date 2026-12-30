# Architecture note

## Product slice
A compact workspace for document creation, rich-text editing, text/Markdown import, persistence and sharing. The scope prioritizes a working vertical slice over imitating all of Google Docs.

## Design
- UI: Next.js App Router, React and Tiptap.
- API: Next.js route handlers with Zod input validation.
- Persistence: Prisma with SQLite; `User`, `Document` and `Share` models.
- Content: Tiptap JSON, preserving headings, inline formatting and lists.
- Identity: seeded demo accounts selected through a cookie.

## Decisions and tradeoffs
Structured editor JSON is stored instead of arbitrary HTML. A relational share table prevents duplicate grants. Server-side access checks protect document reads and updates. Imports are restricted to `.txt` and `.md` (1 MB) to avoid spending the timebox on DOCX parsing. Shared users can edit; only owners can share. The cookie identity is not secure authentication. SQLite is appropriate for a single persistent-disk instance, not horizontally scaled serverless hosting.

## Next 2–4 hours
Add real session authentication, share revocation and viewer/editor roles, then collaborative presence and conflict resolution.