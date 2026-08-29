-- Index de recherche plein texte PostgreSQL sur le contenu des messages.
-- Utilise un index GIN sur une expression to_tsvector (pas de colonne
-- générée supplémentaire nécessaire), interrogé via to_tsquery côté service.
CREATE INDEX IF NOT EXISTS "messages_content_fts_idx"
  ON "messages"
  USING GIN (to_tsvector('french', coalesce("content", '')));
