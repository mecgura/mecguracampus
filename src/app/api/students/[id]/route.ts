import { db } from "@/lib/db";
import { requireUser, schoolScope, unauthorized, badRequest } from "@/lib/session";

interface Ctx { params: Promise<{ id: string }> }

/** Delete a student and all child records (attendance, marks, stars cascade).
 *  Super admin: any student. School admin: only own school's students. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await requireUser();
  if (!user) return unauthorized();
  const { id } = await params;
  const scope = schoolScope(user);

  const student = await db.student.findUnique({ where: { id } });
  if (!student) return badRequest("Student not found.");
  if (scope && student.schoolId !== scope) return unauthorized();

  await db.student.delete({ where: { id } });
  return Response.json({ ok: true });
}
