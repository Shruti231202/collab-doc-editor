# Submission Inventory

## Project Structure

```
assignment-ajaia/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts       # POST login with email
│   │   │   │   ├── me/route.ts          # GET current user
│   │   │   │   └── logout/route.ts      # POST logout
│   │   │   ├── documents/
│   │   │   │   ├── route.ts             # GET/POST documents
│   │   │   │   ├── upload/route.ts      # POST file upload
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts         # GET/PATCH/DELETE document
│   │   │   │       └── share/route.ts   # GET/POST/DELETE shares
│   │   │   └── users/route.ts           # GET all users
│   │   ├── dashboard/page.tsx           # Dashboard with doc lists
│   │   ├── editor/[id]/page.tsx         # Document editor page
│   │   ├── login/page.tsx               # Login page
│   │   ├── layout.tsx                   # Root layout
│   │   ├── page.tsx                     # Root redirect
│   │   └── globals.css                  # Tailwind imports
│   ├── components/
│   │   ├── Editor.tsx                   # Tiptap editor wrapper
│   │   ├── FileUpload.tsx               # File upload component
│   │   ├── ShareDialog.tsx              # Share modal
│   │   └── Toolbar.tsx                  # Editor toolbar
│   ├── lib/
│   │   ├── access.ts                    # Access control utilities
│   │   ├── auth.ts                      # JWT auth helpers
│   │   └── prisma.ts                    # Prisma client singleton
│   └── middleware.ts                    # Auth middleware
├── prisma/
│   ├── schema.prisma                    # Database schema
│   └── seed.ts                          # Seed script
├── __tests__/
│   └── access-control.test.ts           # Access control tests
├── README.md                            # Setup and usage guide
├── ARCHITECTURE.md                      # Technical decisions
├── AI_WORKFLOW.md                       # AI usage documentation
├── SUBMISSION.md                        # This file
├── package.json                         # Dependencies and scripts
├── tsconfig.json                        # TypeScript config
├── tailwind.config.ts                   # Tailwind config
├── vitest.config.ts                     # Test config
└── .env                                 # Environment variables
```

## Key Files

- **`src/app/api/documents/[id]/route.ts`**: Core document CRUD with server-side access checks
- **`src/app/api/documents/[id]/share/route.ts`**: Sharing system with permission management
- **`src/lib/access.ts`**: Centralized access control logic (canRead, canWrite, getDocumentAccess)
- **`src/components/Editor.tsx`**: Tiptap integration with autosave
- **`__tests__/access-control.test.ts`**: 8 passing tests for access control

## Dependencies

### Runtime
- next@14.2.35
- react@18
- @prisma/client@5.22.0
- @tiptap/react, @tiptap/starter-kit, @tiptap/extension-underline, @tiptap/extension-placeholder
- jose (JWT)
- marked (markdown parsing)
- uuid

### Development
- typescript@5
- tailwindcss@3.4
- vitest@4.1
- @testing-library/react
- prisma@5.22.0
- tsx (for running seed script)

## Database Schema

- **User**: id, email (unique), name
- **Document**: id, title, content (Tiptap JSON), ownerId, createdAt, updatedAt
- **Share**: id, documentId, userId, permission ("view"|"edit"), unique constraint on [documentId, userId]

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/login | Login with email |
| GET | /api/auth/me | Get current user |
| POST | /api/auth/logout | Logout |
| GET | /api/documents | List user's documents |
| POST | /api/documents | Create new document |
| GET | /api/documents/[id] | Get document |
| PATCH | /api/documents/[id] | Update document |
| DELETE | /api/documents/[id] | Delete document |
| POST | /api/documents/upload | Upload file |
| GET | /api/documents/[id]/share | List shares |
| POST | /api/documents/[id]/share | Add share |
| DELETE | /api/documents/[id]/share | Remove share |
| GET | /api/users | List all users |
