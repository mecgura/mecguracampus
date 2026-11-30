// Sets a user's password from env: EMAIL + NEWPASS
// Usage: docker compose exec -e EMAIL=owner@mecguracampus.com -e NEWPASS=yourpass app node scripts/set-password.cjs
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const email = process.env.EMAIL;
const newPass = process.env.NEWPASS;
if (!email || !newPass) {
  console.error("Set EMAIL and NEWPASS env vars.");
  process.exit(1);
}
if (newPass.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

const url = process.env.DATABASE_URL;
const adapter = new PrismaPg({ connectionString: url });
const db = new PrismaClient({ adapter });

(async () => {
  const hash = bcrypt.hashSync(newPass, 10);
  const user = await db.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user) {
    console.error("No user with email:", email);
    process.exit(1);
  }
  await db.user.update({ where: { id: user.id }, data: { passwordHash: hash } });
  console.log("PASSWORD SET for", user.email, "(" + user.role + ")");
  await db.$disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
