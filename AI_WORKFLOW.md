# AI Workflow

## Tools Used

- **Primary AI**: Claude (Anthropic) via conversational interface
- **Code Generation**: AI-generated boilerplate, component structures, and API routes
- **Type Checking**: TypeScript with strict mode for compile-time error detection
- **Linting**: ESLint with Next.js configuration

## Where AI Speed Things Up

1. **Project Scaffolding**: AI provided the optimal project structure, Prisma schema design, and component hierarchy, avoiding trial-and-error.

2. **API Route Design**: CRUD operations, authentication middleware, and access control logic were generated with proper error handling patterns.

3. **Tiptap Integration**: Editor configuration, toolbar components, and autosave debounce logic were implemented directly without researching documentation.

4. **File Upload Parsing**: Markdown-to-Tiptap JSON conversion was built with a custom parser, handling edge cases like nested lists and blockquotes.

5. **Access Control**: Server-side permission checks were implemented consistently across all API routes using a centralized utility function.

## What Was Rejected/Rewritten

1. **Prisma 7 Migration**: Initially used Prisma 7, but its ESM-only generated client caused compatibility issues with the seed script runner. Rolled back to Prisma 5 for stability.

2. **Dynamic Import Pattern**: First attempt at making the access control testable used dynamic imports, which caused issues with the Prisma singleton. Refactored to accept optional PrismaClient parameter.

3. **HTML Parser Approach**: Initially tried regex-based HTML parsing for markdown conversion, but switched to a more robust block-level parser for better accuracy.

## Correctness Verification

- **TypeScript**: Strict mode catches type errors at compile time
- **ESLint**: Catches common JavaScript mistakes and enforces coding standards
- **Vitest Tests**: 8 tests covering access control scenarios (owner, edit share, view share, no access)
- **Manual Testing**: Verified end-to-end flow: login → create → edit → save → share → access as another user

## Time Allocation

- Scaffold + Dependencies: 15%
- Auth System: 10%
- Document CRUD: 15%
- Tiptap Editor: 25%
- File Upload: 10%
- Sharing System: 15%
- Testing + Docs: 10%
