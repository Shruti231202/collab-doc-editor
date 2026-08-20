# Architecture Decisions

## What Was Prioritized

The core flow—create, edit, format, save/reload, upload, share, and access control—was built first and most thoroughly. The editor with Tiptap integration, debounced autosave, and format persistence was the primary focus. Server-side access control was enforced at the API layer, ensuring that even if client-side UI hides edit controls, unauthorized write attempts are blocked with proper 403 responses.

## What Was Cut and Why

- **Real-time multiplayer cursors**: Requires WebSocket infrastructure and conflict resolution, adding significant complexity without core functionality.
- **Comments/suggestions**: Not essential for the core editing experience.
- **Version history**: Would require storing snapshots and a diffing algorithm.
- **PDF export**: Not part of the core editing flow.
- **Real authentication**: Mock auth via JWT cookies meets the demo requirements without email/password infrastructure.
- **.docx parsing**: Requires external libraries (mammoth, docx) and adds parsing complexity.

## Technical Decisions

**SQLite over Turso**: Used SQLite for local development simplicity. For Vercel deployment, the ephemeral filesystem limitation is noted. Turso would be the production choice for SQLite compatibility on edge platforms.

**Prisma 5 over 7**: Downgraded from Prisma 7 to 5 due to ESM-only generated client incompatibility with the tsx runner used for seeding. Prisma 5 provides better CJS compatibility.

**Custom markdown parser**: Built a simple HTML-to-Tiptap converter instead of using tiptap-markdown to avoid additional dependencies and maintain control over the conversion output.

**JWT over sessions**: JWT cookies are stateless and don't require server-side session storage, simplifying the architecture for a demo application.
