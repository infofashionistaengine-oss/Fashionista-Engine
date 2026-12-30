import { afterAll, beforeEach, expect, it } from "vitest";
import { prisma } from "../src/config/prisma.js";

beforeEach(() => prisma.user.deleteMany());
afterAll(async () => { await prisma.user.deleteMany(); await prisma.$disconnect(); });

it("creates every new user as a customer", async () => {
  const user = await prisma.user.create({ data: { email: "asha@example.com" } });
  expect(user).toMatchObject({ role: "CUSTOMER", name: null });
});

it("allows an email only once", async () => {
  await prisma.user.create({ data: { email: "asha@example.com" } });
  await expect(prisma.user.create({ data: { email: "asha@example.com" } })).rejects.toMatchObject({ code: "P2002" });
});
