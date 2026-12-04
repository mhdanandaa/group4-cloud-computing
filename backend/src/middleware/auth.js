export const tokens = new Map();

export function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!tokens.has(token)) return res.status(401).json({ message: 'Silakan login dulu' });
  req.user = tokens.get(token);
  next();
}