const prisma = require('../config/prisma');
const userService = require('./user.service');
const conversationService = require('./conversation.service');
const { messageInclude } = require('./message.service');

// Recherche plein texte PostgreSQL (to_tsvector/to_tsquery + index GIN, voir
// migration `add_fulltext_search`). plainto_tsquery gère la tokenisation et
// les accents sans que l'appelant ait à construire une requête tsquery.
async function searchMessages(conversationIds, q) {
  if (conversationIds.length === 0) return [];

  const matches = await prisma.$queryRaw`
    SELECT id FROM "messages"
    WHERE "conversationId" = ANY(${conversationIds})
      AND "isDeletedForEveryone" = false
      AND to_tsvector('french', coalesce("content", '')) @@ plainto_tsquery('french', ${q})
    ORDER BY "createdAt" DESC
    LIMIT 20
  `;

  const ids = matches.map((m) => m.id);
  if (ids.length === 0) return [];

  const messages = await prisma.message.findMany({
    where: { id: { in: ids } },
    include: { ...messageInclude, conversation: { select: { id: true, type: true, name: true } } },
  });

  const order = new Map(ids.map((id, index) => [id, index]));
  return messages.sort((a, b) => order.get(a.id) - order.get(b.id));
}

async function searchAll(userId, rawQuery) {
  const q = (rawQuery || '').trim();
  if (q.length < 2) return { users: [], conversations: [], messages: [] };

  const conversationIds = await conversationService.getUserConversationIds(userId);

  const [users, conversations, messages] = await Promise.all([
    userService.listUsers({ search: q }).then((list) => list.filter((u) => u.id !== userId).slice(0, 10)),
    prisma.conversation.findMany({
      where: {
        id: { in: conversationIds },
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          {
            members: {
              some: {
                userId: { not: userId },
                user: {
                  OR: [
                    { firstName: { contains: q, mode: 'insensitive' } },
                    { lastName: { contains: q, mode: 'insensitive' } },
                  ],
                },
              },
            },
          },
        ],
      },
      include: { members: { where: { hasLeft: false }, include: { user: { select: conversationService.userSelect() } } } },
      take: 15,
    }),
    searchMessages(conversationIds, q),
  ]);

  return { users, conversations, messages };
}

module.exports = { searchAll };
