const ApiError = require('../utils/ApiError');

function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route introuvable: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.name === 'ZodError') {
    return res.status(400).json({
      success: false,
      message: 'Données invalides',
      details: err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  // Erreurs Prisma connues : on évite de renvoyer un 500 générique pour des
  // cas prévisibles (contrainte unique violée, relation encore référencée).
  if (err.code === 'P2002') {
    const fieldLabels = { email: "L'email", matricule: 'Le matricule', name: 'Ce nom' };
    const field = err.meta?.target?.[0];
    const label = fieldLabels[field] || 'Cette valeur';
    return res.status(409).json({ success: false, message: `${label} est déjà utilisé(e) par un autre enregistrement.` });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ success: false, message: 'Ressource introuvable.' });
  }

  const isUploadError = err.name === 'MulterError' || /fichier/i.test(err.message || '');
  const statusCode = err instanceof ApiError ? err.statusCode : err.statusCode || (isUploadError ? 400 : 500);
  const message = statusCode === 500 && process.env.NODE_ENV === 'production'
    ? 'Erreur interne du serveur'
    : err.message || 'Erreur interne du serveur';

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details: err.details || undefined,
  });
}

module.exports = { notFoundHandler, errorHandler };
