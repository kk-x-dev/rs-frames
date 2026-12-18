import { Router } from "express";
import {
  adminCookieName,
  getAdminCookieOptions,
  loginAdmin,
  requireAdmin,
  requireTrustedOrigin,
} from "../middleware/adminAuth.js";

const router = Router();

router.post("/login", requireTrustedOrigin, loginAdmin);
router.get("/session", requireAdmin, (req, res) => {
  res.status(200).json({ admin: req.admin });
});
router.post("/logout", requireTrustedOrigin, (_req, res) => {
  res.clearCookie(adminCookieName, getAdminCookieOptions());
  res.status(200).json({ message: "Logged out" });
});

export default router;
