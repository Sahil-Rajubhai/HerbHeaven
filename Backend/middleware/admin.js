import User from "../models/User.js";

// Middleware: must be used AFTER auth middleware
export const adminOnly = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ error: "Access denied. Admin only." });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ error: "Authorization check failed." });
  }
};
