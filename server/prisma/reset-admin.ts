import 'dotenv/config'
import { prisma } from '../src/db.js'
import { hashPassword } from '../src/auth/password.js'
import { revokeUserSessions } from '../src/auth/session.js'

/* ─────────────────────────────────────────────
   إعادة تعيين باسورد الأدمن مباشرة في قاعدة البيانات.

   بنستخدمه لما الأدمن ينسى الباسورد (لأنه مشفّر ومش بنقدر نرجّعه).

   التشغيل:
     npm run db:reset-admin -- <رقم الدخول> <الباسورد الجديد>
   مثال:
     npm run db:reset-admin -- admin NewPass123
   ───────────────────────────────────────────── */

const loginId = process.argv[2] ?? 'admin'
const newPassword = process.argv[3]

async function main() {
  if (!newPassword) {
    throw new Error('لازم تحدد الباسورد الجديد: npm run db:reset-admin -- admin NewPass123')
  }
  if (newPassword.length < 6) {
    throw new Error('الباسورد لازم 6 حروف على الأقل')
  }

  const admin = await prisma.user.findFirst({ where: { loginId, role: 'ADMIN' } })
  if (!admin) {
    throw new Error(`مفيش أدمن برقم الدخول "${loginId}"`)
  }

  await prisma.user.update({
    where: { id: admin.id },
    data: {
      passwordHash: await hashPassword(newPassword),
      status: 'ACTIVE',
      mustChangePassword: false,
    },
  })

  // نخرج أي جلسة قديمة مفتوحة بالباسورد القديم.
  await revokeUserSessions(admin.id)

  console.log(`✅ تم تغيير باسورد الأدمن "${loginId}" بنجاح.`)
}

main()
  .catch(error => {
    console.error('❌ فشل السكربت:', error instanceof Error ? error.message : error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
