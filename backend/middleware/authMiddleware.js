// authMiddleware is no longer using JWT.
// Keep the export so routes can still import it if needed.
const protect = (req, res, next) => {
  next();
};

module.exports = { protect }; // export the middleware
