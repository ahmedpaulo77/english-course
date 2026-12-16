import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from './generated/prisma/client.js'
import { env } from './env.js'

/* اتصال واحد بقاعدة البيانات بنستخدمه في كل المشروع.

   ملاحظة عن Neon: قاعدة البيانات بتنام لما مفيش استخدام، وبنصحّيها تاني
   عند أول طلب. عشان كده خلّينا الاتصالات قصيرة العمر ومنعناها من إنها
   تعيد استخدام اتصالات قديمة/مقفولة. */
const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 5_000,
  connectionTimeoutMillis: 25_000,
  keepAlive: true,
})

export const prisma = new PrismaClient({ adapter })

export type { Prisma } from './generated/prisma/client.js'
