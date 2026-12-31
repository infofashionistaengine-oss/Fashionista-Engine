import { prisma } from "../config/prisma.js";
import { clearSessionCookie, readSession } from "../modules/auth/sessions.js";
import { AppError } from "../utils/AppError.js";

export const publicUser = { id: true, email: true, name: true, role: true };

/** Reads the user from the database every time, so a changed role or a deleted account counts at once. */
export async function requireUser(req, res, next) {
  const session = await readSession(req);
  const user = session && (await prisma.user.findUnique({ where: { id: session.userId }, select: publicUser }));
  if (!user) {
    clearSessionCookie(req, res);
    throw new AppError(401, "NOT_SIGNED_IN", "Please sign in first.");
  }
  req.user = user;
  next();
}

function onlyAdmin(req, res, next) {
  next(req.user.role === "ADMIN" ? undefined : new AppError(403, "ADMIN_ONLY", "You do not have access to this."));
}

/** Use on every admin route: `router.use(requireAdmin)` */
export const requireAdmin = [requireUser, onlyAdmin];
