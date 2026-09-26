import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const url = process.env.DATABASE_URL ?? "";
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const accounts: [string, string][] = [
  ["owner@mecguracampus.com", "Admin@12345"],
  ["school@gnps.com", "School@12345"],
  ["parent.arshdeep@example.com", "Parent@12345"],
  ["parent.navjot@example.com", "Parent@12345"],
];

async function main() {
  for (const [email, password] of accounts) {
    const passwordHash = await bcrypt.hash(password, 10);
    const res = await db.user.updateMany({ where: { email }, data: { passwordHash } });
    console.log(`reset ${email} -> ${password} (matched ${res.count})`);
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
