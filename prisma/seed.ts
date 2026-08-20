import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const alice = await prisma.user.upsert({
    where: { email: "alice@demo.com" },
    update: {},
    create: {
      email: "alice@demo.com",
      name: "Alice",
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@demo.com" },
    update: {},
    create: {
      email: "bob@demo.com",
      name: "Bob",
    },
  });

  const charlie = await prisma.user.upsert({
    where: { email: "charlie@demo.com" },
    update: {},
    create: {
      email: "charlie@demo.com",
      name: "Charlie",
    },
  });

  const doc1 = await prisma.document.create({
    data: {
      title: "Welcome Document",
      content: JSON.stringify({
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: "Welcome to Collab Editor" }],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "This is a sample document created by Alice. You can edit this document or share it with others.",
              },
            ],
          },
          {
            type: "heading",
            attrs: { level: 2 },
            content: [{ type: "text", text: "Features" }],
          },
          {
            type: "bulletList",
            content: [
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "Rich text editing with Tiptap" }],
                  },
                ],
              },
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "File upload support (.txt and .md)" }],
                  },
                ],
              },
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "Document sharing with permissions" }],
                  },
                ],
              },
            ],
          },
        ],
      }),
      ownerId: alice.id,
    },
  });

  const doc2 = await prisma.document.create({
    data: {
      title: "Meeting Notes",
      content: JSON.stringify({
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: "Meeting Notes - Q4 Planning" }],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Attendees: Alice, Bob, Charlie",
              },
            ],
          },
          {
            type: "heading",
            attrs: { level: 2 },
            content: [{ type: "text", text: "Action Items" }],
          },
          {
            type: "orderedList",
            content: [
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "Alice to prepare the budget proposal" }],
                  },
                ],
              },
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "Bob to research competitor analysis" }],
                  },
                ],
              },
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "Charlie to update project timeline" }],
                  },
                ],
              },
            ],
          },
        ],
      }),
      ownerId: bob.id,
    },
  });

  await prisma.share.create({
    data: {
      documentId: doc1.id,
      userId: bob.id,
      permission: "edit",
    },
  });

  await prisma.share.create({
    data: {
      documentId: doc2.id,
      userId: alice.id,
      permission: "view",
    },
  });

  console.log("Seeded users:", { alice, bob, charlie });
  console.log("Seeded documents:", { doc1, doc2 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
