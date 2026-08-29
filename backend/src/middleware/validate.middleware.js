// Valide req.body avec un schéma Zod et remplace req.body par la version
// parsée (types coercés, champs inconnus retirés). Les erreurs de validation
// sont transformées en réponse 400 par error.middleware.js (ZodError).
const validate = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body);
  next();
};

module.exports = { validate };
