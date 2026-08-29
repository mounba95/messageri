export function getOtherMember(conversation, currentUserId) {
  if (!conversation || conversation.type !== 'PRIVATE') return null;
  return conversation.members?.find((m) => m.userId !== currentUserId)?.user || null;
}

export function conversationDisplayName(conversation, currentUserId) {
  if (!conversation) return '';
  if (conversation.type === 'GROUP') return conversation.name || 'Groupe';
  const other = getOtherMember(conversation, currentUserId);
  return other ? `${other.firstName} ${other.lastName}` : 'Conversation';
}

export function conversationAvatarUser(conversation, currentUserId) {
  if (!conversation) return null;
  if (conversation.type === 'GROUP') return { firstName: conversation.name, lastName: '', avatar: conversation.avatar };
  return getOtherMember(conversation, currentUserId);
}
