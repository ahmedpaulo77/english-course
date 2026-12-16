/* هوية المنصة — مؤقتة لحد ما العميلة تبعت الاسم واللوجو والألوان النهائية. */

export const BRAND = {
  name: 'Lingua',
  nameAr: 'لينجوا',
  /** رقم واتساب العميلة (بصيغة دولية بدون + وبدون مسافات). */
  whatsapp: '201000000000',
  email: 'hello@lingua.example',
}

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${BRAND.whatsapp}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}
