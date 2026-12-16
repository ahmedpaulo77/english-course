/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** رابط الـ API. في التطوير '/api' (بروكسي Vite)، وفي الإنتاج الرابط الكامل. */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
