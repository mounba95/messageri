// Doit rester synchronisé avec EDIT_WINDOW_MS côté backend
// (backend/src/services/message.service.js) — le backend reste la source
// de vérité (renvoie une erreur 403 passé ce délai), ceci ne sert qu'à
// masquer les actions côté UI avant même d'appeler l'API.
export const EDIT_WINDOW_MS = 15 * 60 * 1000;

export function isWithinEditWindow(createdAt) {
  return Date.now() - new Date(createdAt).getTime() <= EDIT_WINDOW_MS;
}
