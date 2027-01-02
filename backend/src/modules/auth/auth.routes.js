import { Router } from "express";
import { z } from "zod";
import { monitor } from "../../config/monitor.js";
import { prisma } from "../../config/prisma.js";
import { publicUser, requireUser } from "../../middlewares/auth.js";
import { limitPerIp, useLimit } from "../../middlewares/rateLimit.js";
import { AppError } from "../../utils/AppError.js";
import { sendMail } from "../../utils/mail.js";
import { validate } from "../../utils/validate.js";
import { checkAdminLogin } from "./adminLogin.js";
import { reserveOtpEmail } from "./dailyCap.js";
import { createOtp, deleteOtp, OTP_SECONDS, useOtp } from "./otp.js";
import { clearSessionCookie, deleteSession, startSession } from "./sessions.js";
import { checkBot } from "./turnstile.js";

const MINUTE = 60;
const HOUR = 60 * MINUTE;

const email = z
  .string({ error: "Enter your email address." })
  .trim()
  .toLowerCase()
  .max(254, { error: "This email address is too long." })
  .pipe(z.email({ error: "Enter an email address like name@example.com." }));
const requestBody = z.object({ email, turnstileToken: z.unknown() });
const verifyBody = z.object({ email, code: z.string({ error: "Enter the 6-digit code." }).trim().regex(/^\d{6}$/, { error: "Enter the 6-digit code." }) });
const adminBody = z.object({ email, password: z.string({ error: "Enter your password." }).min(1, { error: "Enter your password." }).max(200, { error: "This password is too long." }) });

export const authRoutes = Router();

authRoutes.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

/**
 * The order matters. The bot check comes before anything that belongs to an email address or to the whole site, so a bot
 * can't use up a customer's limit or the daily cap. Nothing here looks up the user, so new and existing emails get the
 * same answer.
 */
authRoutes.post("/otp/request", limitPerIp("otp-request", 20, HOUR), async (req, res) => {
  const { email, turnstileToken } = validate(requestBody, req.body);
  await checkBot(turnstileToken, "sign-in");
  await useLimit("otp-email-minute", email, 1, MINUTE);
  await useLimit("otp-email-hour", email, 5, HOUR);
  await reserveOtpEmail();

  const code = await createOtp(email);
  try {
    await sendMail({
      to: email,
      subject: "Your Fashionista Engine sign-in code",
      text: `Your sign-in code is ${code}\n\nIt works once, for the next 5 minutes. If you did not ask for it, you can ignore this email. Never share this code with anyone.`,
    });
  } catch (err) {
    await deleteOtp(email);
    console.error("Sign-in email not sent:", err.message);
    monitor.error(err);
    throw new AppError(503, "EMAIL_FAILED", "We could not send the email. Please try again in a minute.");
  }
  res.json({ expiresIn: OTP_SECONDS, resendIn: MINUTE });
});

authRoutes.post("/otp/verify", limitPerIp("otp-verify", 20, 15 * MINUTE), async (req, res) => {
  const { email, code } = validate(verifyBody, req.body);
  if (!(await useOtp(email, code))) throw new AppError(400, "OTP_INVALID", "This code is wrong or has expired. Check it, or ask for a new one.");

  const user = await prisma.user.upsert({ where: { email }, update: {}, create: { email }, select: publicUser });
  await startSession(req, res, user.id);
  res.json({ user });
});

/** The email and password come from the server's settings, so nobody can create or change an admin through the API. */
authRoutes.post("/admin/login", limitPerIp("admin-login", 10, 15 * MINUTE), async (req, res) => {
  const { email, password } = validate(adminBody, req.body);
  checkAdminLogin(email, password);

  const user = await prisma.user.upsert({ where: { email }, update: { role: "ADMIN" }, create: { email, role: "ADMIN" }, select: publicUser });
  await startSession(req, res, user.id);
  res.json({ user });
});

authRoutes.post("/logout", requireUser, async (req, res) => {
  await deleteSession(req);
  clearSessionCookie(req, res);
  res.status(204).end();
});

authRoutes.get("/me", requireUser, (req, res) => res.json({ user: req.user }));
