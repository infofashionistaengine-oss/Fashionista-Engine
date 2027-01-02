import { env } from "../../config/env.js";
import { increase, read } from "../../config/memory.js";
import { monitor } from "../../config/monitor.js";
import { oneStep, redis } from "../../config/redis.js";
import { AppError } from "../../utils/AppError.js";
import { sendMail } from "../../utils/mail.js";

const KEEP_SECONDS = 2 * 24 * 60 * 60;

// Checking and counting are one step in Redis, so requests sent together can't pass the cap
const reserve = oneStep(`
if tonumber(redis.call('GET', KEYS[1]) or '0') >= tonumber(ARGV[1]) then return 0 end
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end
return count`, (key, max, seconds) => (read(key)?.value >= max ? 0 : increase(key, seconds)[0]));

/** The day changes at midnight UTC. */
const today = () => new Date().toISOString().slice(0, 10);

async function alertOnce(percent, day) {
  const first = await redis.set(`otp-alert:${day}:${percent}`, "1", "EX", KEEP_SECONDS, "NX");
  if (!first) return;
  const subject = `Sign-in emails: ${percent}% of today's limit used`;
  const text = percent === 100
    ? `All ${env.OTP_DAILY_LIMIT} sign-in emails for ${day} (UTC) are used. New sign-ins are off until midnight UTC. Customers who are already signed in are not affected.`
    : `${percent}% of the ${env.OTP_DAILY_LIMIT} sign-in emails for ${day} (UTC) are used. At 100%, new sign-ins stop until midnight UTC.`;
  monitor.alert(subject);
  if (!env.ALERT_EMAIL) return console.warn(subject);
  await sendMail({ to: env.ALERT_EMAIL, subject, text });
}

/** Takes one of today's sign-in emails, or refuses. A failed send still counts, because Brevo may have counted it. */
export async function reserveOtpEmail() {
  const day = today();
  const count = await reserve(`otp-emails:${day}`, env.OTP_DAILY_LIMIT, KEEP_SECONDS);
  const used = count === 0 ? env.OTP_DAILY_LIMIT : count;

  for (const percent of [80, 100]) {
    // Not awaited: the customer should not wait for our alert, or get an error because of it
    if (used * 100 >= env.OTP_DAILY_LIMIT * percent) alertOnce(percent, day).catch((err) => console.error("Daily limit alert not sent:", err.message));
  }
  if (count === 0) throw new AppError(503, "OTP_UNAVAILABLE", "We can't send more sign-in codes today. Please try again tomorrow.");
}
