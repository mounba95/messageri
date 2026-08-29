const { z } = require('zod');

const uuid = z.string().uuid();

const attachmentSchema = z.object({
  fileName: z.string().min(1),
  // Chemin relatif (ex: /uploads/images/xxx.jpg) depuis le correctif multi-
  // origine — pas une URL absolue à valider avec .url().
  fileUrl: z.string().min(1),
  storageKey: z.string().optional(),
  mimeType: z.string().min(1),
  fileSize: z.number().int().nonnegative(),
});

const createMessageSchema = z.object({
  conversationId: uuid,
  content: z.string().max(5000).optional(),
  type: z.enum(['TEXT', 'IMAGE', 'FILE', 'AUDIO']).optional(),
  replyToId: uuid.optional(),
  attachments: z.array(attachmentSchema).optional(),
});

const updateMessageSchema = z.object({
  content: z.string().min(1).max(5000),
});

const reactionSchema = z.object({
  emoji: z.string().min(1).max(8),
});

const forwardMessageSchema = z.object({
  targetConversationIds: z.array(uuid).min(1),
});

const createConversationSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('PRIVATE'), userId: uuid }),
  z.object({
    type: z.literal('GROUP'),
    name: z.string().min(1).max(100),
    description: z.string().max(500).optional(),
    memberIds: z.array(uuid).optional(),
  }),
]);

const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  memberIds: z.array(uuid).optional(),
});

const updateGroupSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  avatar: z.string().min(1).optional(), // chemin relatif (/uploads/...), pas une URL absolue
});

const addMembersSchema = z.object({
  memberIds: z.array(uuid).min(1),
});

const updateMemberRoleSchema = z.object({
  role: z.enum(['MEMBER', 'ADMIN']),
});

const updateUserSchema = z
  .object({
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    phone: z.string().max(30).nullable(),
    email: z.string().email(),
    password: z.string().min(6),
    avatar: z.string().min(1).nullable(), // chemin relatif (/uploads/...), pas une URL absolue
    function: z.string().max(150).nullable(),
    direction: z.string().max(150).nullable(),
    role: z.enum(['ADMIN', 'DIRECTEUR', 'RESPONSABLE', 'AGENT']),
    serviceId: z.string().uuid().nullable(),
    isActive: z.boolean(),
  })
  .partial();

const resetPasswordSchema = z.object({
  password: z.string().min(6),
});

const serviceSchema = z.object({
  name: z.string().min(1).max(150),
  direction: z.string().max(150).optional(),
  description: z.string().max(500).optional(),
});

const updateSettingsSchema = z.object({
  maxFileSizeMb: z.number().int().positive().max(500).optional(),
  allowedFileTypes: z.string().min(1).optional(),
  messageRetentionDays: z.number().int().nonnegative().nullable().optional(),
  notificationsEnabled: z.boolean().optional(),
});

module.exports = {
  createMessageSchema,
  updateMessageSchema,
  reactionSchema,
  forwardMessageSchema,
  createConversationSchema,
  createGroupSchema,
  updateGroupSchema,
  addMembersSchema,
  updateMemberRoleSchema,
  updateUserSchema,
  resetPasswordSchema,
  serviceSchema,
  updateSettingsSchema,
};
