const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401);
    throw new Error("Non autorisé, token manquant");
  }

  const token = header.split(" ")[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    res.status(401);
    throw new Error("Non autorisé, token invalide");
  }
  const user = await User.findById(decoded.id);
  if (!user) {
    res.status(401);
    throw new Error("Utilisateur introuvable");
  }
  if (user.isBlocked) {
    res.status(403);
    throw new Error("Compte bloqué");
  }
  req.user = user;
  next();
});

// The active user a token belongs to, or null. Throws if the token is invalid.
async function userFromToken(token) {
  const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  const user = await User.findById(id);
  return user && !user.isBlocked ? user : null;
}

// For public routes that show more to some signed-in users: identifies the
// caller when a valid token is sent, and otherwise carries on anonymously.
const optionalAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    try {
      const user = await userFromToken(header.split(" ")[1]);
      if (user) req.user = user;
    } catch {
      // Invalid or expired token: treated like no token.
    }
  }
  next();
});

const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  res.status(403);
  throw new Error("Accès réservé aux administrateurs");
};

module.exports = { protect, optionalAuth, admin, userFromToken };
