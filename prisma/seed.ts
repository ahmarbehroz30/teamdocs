import { PrismaClient, ShareRole } from '@prisma/client';

const prisma = new PrismaClient();

const SEED_USERS = [
  { email: 'ahmar@ajaia.local', name: 'Ahmar' },
  { email: 'reviewer@ajaia.local', name: 'Reviewer' },
  { email: 'teammate@ajaia.local', name: 'Teammate' },
] as const;

const SEED_DOC_1 = {
  id: 'seed_doc_roadmap_brief',
  title: 'Q1 product roadmap brief',
  content: [
    '<h1>Overview</h1>',
    '<p>This brief aligns engineering, design, and operations around the three milestones we plan to ship before the end of the quarter. Keep feedback focused on scope trade-offs and customer impact.</p>',
    '<h2>Priorities for this cycle</h2>',
    '<ul>',
    '<li><p>Improve document opening speed and tighten autosave recovery on slow networks.</p></li>',
    '<li><p>Introduce view-only and edit-level sharing controls with clear inline warnings.</p></li>',
    '<li><p>Support importing existing drafts from Markdown, plain text, and Word files.</p></li>',
    '</ul>',
    '<p>Please leave inline notes in this draft ahead of Thursday’s review meeting so we can lock the final engineering schedule.</p>',
  ].join(''),
};

const SEED_DOC_2 = {
  id: 'seed_doc_style_guidelines',
  title: 'Editorial style guidelines',
  content: [
    '<h1>Writing for clarity</h1>',
    '<p>Every note, policy, and customer update should read like a calm conversation with a thoughtful colleague. Short sentences and plain verbs beat formal jargon every time.</p>',
    '<ul>',
    '<li><p>Lead with the conclusion before adding supporting background.</p></li>',
    '<li><p>Use sentence case for headings, labels, and button text.</p></li>',
    '<li><p>Replace vague placeholders with concrete examples and real dates.</p></li>',
    '</ul>',
  ].join(''),
};

async function main() {
  const usersByEmail = new Map<string, { id: string; email: string; name: string }>();

  for (const user of SEED_USERS) {
    const record = await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: {
        email: user.email,
        name: user.name,
      },
    });
    usersByEmail.set(user.email, record);
  }

  const ahmar = usersByEmail.get('ahmar@ajaia.local');
  const reviewer = usersByEmail.get('reviewer@ajaia.local');

  if (!ahmar || !reviewer) {
    throw new Error('Failed to seed required users.');
  }

  const roadmapDoc = await prisma.document.upsert({
    where: { id: SEED_DOC_1.id },
    update: {},
    create: {
      id: SEED_DOC_1.id,
      title: SEED_DOC_1.title,
      content: SEED_DOC_1.content,
      ownerId: ahmar.id,
    },
  });

  await prisma.document.upsert({
    where: { id: SEED_DOC_2.id },
    update: {},
    create: {
      id: SEED_DOC_2.id,
      title: SEED_DOC_2.title,
      content: SEED_DOC_2.content,
      ownerId: ahmar.id,
    },
  });

  await prisma.documentShare.upsert({
    where: {
      documentId_userId: {
        documentId: roadmapDoc.id,
        userId: reviewer.id,
      },
    },
    update: {
      role: ShareRole.EDITOR,
    },
    create: {
      documentId: roadmapDoc.id,
      userId: reviewer.id,
      role: ShareRole.EDITOR,
    },
  });

  console.log('Seed complete: 3 users, 2 documents, 1 editor share.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
