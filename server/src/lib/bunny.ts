import { createHash } from 'node:crypto'
import { env } from '../env.js'
import { AppError } from '../errors.js'

/* توليد رابط تشغيل Bunny Stream موقّع (Embed View Token).

   ليه بنعمل كده؟ عشان الفيديو ميبقاش مفتوح لأي حد عنده الرابط.
   السيرفر لوحده اللي عنده مفتاح التوقيع، وبالتالي هو الوحيد اللي يقدر
   يولّد رابط شغّال لمدة محدودة.

   التركيبة (من دوكيومنتيشن Bunny الرسمي):
     token   = SHA256_HEX(tokenKey + videoGuid + expires)
     expires = وقت الانتهاء بـ UNIX timestamp بالثواني
     الرابط  = https://iframe.mediadelivery.net/embed/{libraryId}/{videoGuid}?token=..&expires=..

   مهم: المفتاح (tokenKey) ميتحطّش في الواجهة أبداً — بيتولّد هنا بس. */

/** هل بيانات Bunny مظبّطة؟ (لو لأ، التشغيل هيرجّع رسالة واضحة). */
export function isBunnyConfigured(): boolean {
  return Boolean(env.BUNNY_LIBRARY_ID)
}

export function createPlaybackUrl(
  videoGuid: string,
  ttlMinutes: number,
): { embedUrl: string; expiresAt: string | null } {
  if (!env.BUNNY_LIBRARY_ID) {
    throw new AppError(
      503,
      'PLAYBACK_NOT_CONFIGURED',
      'مشغّل الفيديو لسه مش متظبّط (بيانات Bunny ناقصة)',
    )
  }

  const expires = Math.floor(Date.now() / 1000) + ttlMinutes * 60
  const base = `https://iframe.mediadelivery.net/embed/${env.BUNNY_LIBRARY_ID}/${videoGuid}`

  // لو المكتبة مفعّلة "التحقق بالتوكن" لازم نحط التوكن؛ لو مش مفعّلة نرجّع الرابط العادي.
  if (!env.BUNNY_EMBED_TOKEN_KEY) {
    return { embedUrl: base, expiresAt: null }
  }

  const token = createHash('sha256')
    .update(`${env.BUNNY_EMBED_TOKEN_KEY}${videoGuid}${expires}`)
    .digest('hex')

  return {
    embedUrl: `${base}?token=${token}&expires=${expires}`,
    expiresAt: new Date(expires * 1000).toISOString(),
  }
}
