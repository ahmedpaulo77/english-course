/* رابط ملف من مجلد public مع مراعاة الـ base بتاع Vite.
   مهم على GitHub Pages لأن الموقع بيتنشر تحت /english-course/ مش على الجذر. */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`
  return `${base}${path.replace(/^\/+/, '')}`
}
