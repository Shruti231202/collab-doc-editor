# Collaborative Document Editor

A lightweight collaborative document editor built with Next.js, Tiptap, SQLite, and Prisma.

## Quick Start

```bash
# Install dependencies
npm install

# Initialize database and seed data
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Seeded Test Accounts

| Name    | Email              |
|---------|-------------------|
| Alice   | alice@demo.com    |
| Bob     | bob@demo.com      |
| Charlie | charlie@demo.com  |

## Features

- **Rich Text Editing**: Bold, italic, underline, headings (H1/H2), bullet lists, numbered lists
- **Autosave**: Content saves automatically after 2 seconds of inactivity
- **File Upload**: Import `.txt` and `.md` files (max 5MB)
- **Document Sharing**: Share documents with view or edit permissions
- **Access Control**: Server-enforced permission checks

## Supported File Types

- `.txt` - Plain text files (wrapped in paragraphs)
- `.md` - Markdown files (converted to rich text)

**Note**: `.docx` and other formats are not supported. You'll see a clear error message if you try to upload an unsupported file type.

## Development

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run test         # Run tests
npm run db:push      # Push schema changes to database
npm run db:seed      # Seed database with test data
npm run db:reset     # Reset and reseed database
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Editor**: Tiptap
- **Database**: SQLite + Prisma
- **Auth**: Mock (JWT cookies)
- **Styling**: Tailwind CSS
- **Testing**: Vitest

## Deployment

For Vercel deployment, note that SQLite uses the ephemeral filesystem. Data will persist during the function execution but resets on cold starts. For production use, consider switching to Turso (SQLite-compatible edge database).

To deploy to Vercel:
1. Push to a Git repository
2. Import in Vercel dashboard
3. Set environment variable `JWT_SECRET` to a secure random string
4. Deploy
