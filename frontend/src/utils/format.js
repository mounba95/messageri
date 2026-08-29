import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';

export function formatMessageTime(date) {
  return format(new Date(date), 'HH:mm');
}

export function formatConversationTime(date) {
  const d = new Date(date);
  if (isToday(d)) return format(d, 'HH:mm');
  if (isYesterday(d)) return 'Hier';
  return format(d, 'dd/MM/yyyy');
}

export function formatLastSeen(date) {
  if (!date) return 'Jamais connecté';
  return `Vu ${formatDistanceToNow(new Date(date), { addSuffix: true, locale: fr })}`;
}

export function initials(firstName, lastName) {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
}

export function fullName(user) {
  if (!user) return '';
  return `${user.firstName} ${user.lastName}`;
}
