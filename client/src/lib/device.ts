/* معرّف الجهاز.

   الخادم بيسمح بدخول جهاز واحد لكل حساب (قاعدة الجهاز الواحد)،
   فبنولّد معرّف عشوائي مرة واحدة ونحفظه في المتصفح، ونبعته مع كل دخول. */

const STORAGE_KEY = 'courses-device-id'

export function getDeviceId(): string {
  let deviceId = localStorage.getItem(STORAGE_KEY)
  if (!deviceId) {
    deviceId =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`
    localStorage.setItem(STORAGE_KEY, deviceId)
  }
  return deviceId
}
