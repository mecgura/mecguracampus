import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { requireUser, unauthorized, badRequest } from "@/lib/session";
import { z } from "zod";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6).max(120),
});

export async function POST(req: Request) {
  const sessionUser = await requireUser(["super", "school", "parent"]);
  if (!sessionUser) return unauthorized();

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("Current password aur naya password (min 6 chars) dalo.");

  const user = await db.user.findUnique({ where: { id: sessionUser.id } });
  if (!user) return unauthorized();

  const ok = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!ok) return badRequest("Current password galat hai.");

  const hash = await bcrypt.hash(parsed.data.newPassword, 10);
  await db.user.update({ where: { id: user.id }, data: { passwordHash: hash } });

  return Response.json({ ok: true });
}
