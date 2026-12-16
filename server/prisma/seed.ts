import 'dotenv/config'
import { prisma } from '../src/db.js'
import { hashPassword } from '../src/auth/password.js'

/* ─────────────────────────────────────────────
   بيانات تجريبية (Seed)

   بينشئ: أدمن واحد (المدرسة)، 3 طلاب تجريبيين، و5 مستويات،
   ومعاهم شوية فيديوهات وهمية (عشان نجرّب الشكل).

   التشغيل:  npm run db:seed
   آمن تتشغّله أكتر من مرة — بيمسح البيانات القديمة ويبنيها من جديد.
   ───────────────────────────────────────────── */

const ADMIN_ID = process.env.SEED_ADMIN_ID ?? 'admin'
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? 'admin1234'
const STUDENT_PASSWORD = process.env.SEED_STUDENT_PASSWORD ?? 'student1234'
const VIDEOS_PER_LEVEL = Number(process.env.SEED_VIDEOS_PER_LEVEL ?? 12)

const LEVELS = [
  { slug: 'level-1', titleAr: 'المستوى الأول — المبتدئ', titleEn: 'Level 1 — Beginner' },
  { slug: 'level-2', titleAr: 'المستوى الثاني — ما قبل المتوسط', titleEn: 'Level 2 — Elementary' },
  { slug: 'level-3', titleAr: 'المستوى الثالث — المتوسط', titleEn: 'Level 3 — Intermediate' },
  { slug: 'level-4', titleAr: 'المستوى الرابع — فوق المتوسط', titleEn: 'Level 4 — Upper-Intermediate' },
  { slug: 'level-5', titleAr: 'المستوى الخامس — المتقدم', titleEn: 'Level 5 — Advanced' },
] as const

const STUDENTS = [
  { loginId: 'STU001', name: 'أحمد محمود', phone: '01000000001' },
  { loginId: 'STU002', name: 'سارة علي', phone: '01000000002' },
  { loginId: 'STU003', name: 'محمد حسن', phone: '01000000003' },
] as const

async function main() {
  console.log('🌱 بدء تعبئة البيانات...')

  // 1) نمسح البيانات القديمة بالترتيب الصح (اللي بيعتمد على غيره يتشال الأول).
  await prisma.videoGrant.deleteMany()
  await prisma.levelGrant.deleteMany()
  await prisma.video.deleteMany()
  await prisma.level.deleteMany()
  await prisma.session.deleteMany()
  await prisma.adminLog.deleteMany()
  await prisma.user.deleteMany()

  // 2) الأدمن (المدرسة). الباسورد مش مؤقت لأنها هي صاحبة النظام.
  const adminHash = await hashPassword(ADMIN_PASSWORD)
  const admin = await prisma.user.create({
    data: {
      role: 'ADMIN',
      loginId: ADMIN_ID,
      name: 'إدارة المدرسة',
      passwordHash: adminHash,
      status: 'ACTIVE',
      mustChangePassword: false,
    },
  })
  console.log(`👤 أدمن: ${admin.loginId} / ${ADMIN_PASSWORD}`)

  // 3) الطلاب. باسورد مؤقت => mustChangePassword = true.
  const studentHash = await hashPassword(STUDENT_PASSWORD)
  const students = []
  for (const s of STUDENTS) {
    const student = await prisma.user.create({
      data: {
        role: 'STUDENT',
        loginId: s.loginId,
        name: s.name,
        phone: s.phone,
        passwordHash: studentHash,
        status: 'ACTIVE',
        mustChangePassword: true,
      },
    })
    students.push(student)
    console.log(`👤 طالب: ${student.loginId} / ${STUDENT_PASSWORD}`)
  }

  // 4) المستويات + فيديوهات وهمية جوه كل مستوى.
  const levels = []
  for (const [index, level] of LEVELS.entries()) {
    const created = await prisma.level.create({
      data: {
        slug: level.slug,
        titleAr: level.titleAr,
        titleEn: level.titleEn,
        order: index + 1,
        videos: {
          create: Array.from({ length: VIDEOS_PER_LEVEL }, (_, i) => ({
            title: `درس تجريبي ${i + 1} — ${level.titleEn}`,
            // ملاحظة: دي أرقام وهمية. الفيديوهات الحقيقية بتترفع على Bunny
            // وبيتحط رقمها (GUID) من لوحة الأدمن.
            bunnyGuid: `seed-${level.slug}-v${i + 1}`,
            order: i + 1,
            source: 'BUNNY' as const,
          })),
        },
      },
      include: { videos: true },
    })
    levels.push(created)
    console.log(`📚 ${created.titleAr}: ${created.videos.length} فيديو`)
  }

  // 5) صلاحيات تجريبية لتسهيل الاختبار:
  //    - STU001: المستوى الأول كامل + المستوى الثاني كامل.
  //    - STU002: المستوى الثالث كامل + فيديو واحد مفرد من المستوى الرابع.
  //    - STU003: من غير أي صلاحية (لاختبار حالة "مفيش فيديوهات").
  const [stu1, stu2] = students
  if (stu1) {
    await prisma.levelGrant.createMany({
      data: [
        { userId: stu1.id, levelId: levels[0]!.id },
        { userId: stu1.id, levelId: levels[1]!.id },
      ],
    })
  }
  if (stu2) {
    await prisma.levelGrant.create({ data: { userId: stu2.id, levelId: levels[2]!.id } })
    const singleVideo = levels[3]!.videos[0]
    if (singleVideo) {
      await prisma.videoGrant.create({ data: { userId: stu2.id, videoId: singleVideo.id } })
    }
  }

  console.log('✅ خلصت التعبئة.')
}

main()
  .catch(error => {
    console.error('❌ فشل السكربت:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
