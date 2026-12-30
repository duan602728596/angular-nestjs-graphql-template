import type { Locale } from '@exhaustive-ui/locale/js/locale.js'

export interface II18nMessages {
  locale: string
  translations: Record<string, string>
}

export interface ILocaleItem {
  i18n: Locale
  ngLocale?: any
}

/** 所有locale文件 */
export const localeMap: Record<string, () => Promise<ILocaleItem>> = {
  'en-US': async (): Promise<ILocaleItem> => {
    const { en } = await import('@exhaustive-ui/locale/js/en.js', { with: { type: 'json' } })
    return { i18n: en }
  },

  'zh-CN': async (): Promise<ILocaleItem> => {
    const [{ zh_CN }, { default: ngLocale }] = await Promise.all([
      import('@exhaustive-ui/locale/js/zh_CN.js'),
      import('@angular/common/locales/zh'),
    ])
    return { i18n: zh_CN, ngLocale }
  },
}

/** 支持的语言 */
export const supportedLocales: Array<string> = Object.keys(localeMap)
export const supportedLowerCaseLocales: Array<string> = supportedLocales.map((o: string): string => o.toLocaleLowerCase())

export { getLocaleBaseHref, type IParseLocaleReturnType, parseLocale } from './parseLocale'
