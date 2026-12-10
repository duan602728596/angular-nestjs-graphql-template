import { APP_BASE_HREF } from '@angular/common'
import { type EnvironmentProviders, LOCALE_ID, type Provider } from '@angular/core'

/**
 * 定义app使用的自定义token
 */

type TProvideReturnType = Provider | EnvironmentProviders | Array<Provider | EnvironmentProviders>

/**
 * 定义BaseHref
 * @param {string | undefined} baseHref
 * @return {TProvideReturnType}
 */
export function provideAppBaseHref(baseHref: string | undefined): TProvideReturnType {
  return baseHref ? {
    provide: APP_BASE_HREF,
    useValue: baseHref,
  } : []
}

/**
 * 定义app的语言
 * @param {string | undefined} locale
 * @param {any | undefined} ngLocale - ng locale，例如 @angular/common/locales/fa，当为undefined时，表示用的是默认的，不需要注入
 * @return {TProvideReturnType}
 */
export function provideLocalId(locale: string | undefined, ngLocale: any | undefined): TProvideReturnType {
  return ngLocale ? {
    provide: LOCALE_ID,
    useValue: locale,
  } : []
}
