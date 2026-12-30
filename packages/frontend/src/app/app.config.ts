import type { Preset } from '@exhaustive-ui/themes/types'
import { registerLocaleData } from '@angular/common'
import { type ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core'
import { provideClientHydration } from '@angular/platform-browser'
import { provideExhaustive } from '@exhaustive-ui/core/config'
import { definePreset } from '@exhaustive-ui/themes'
import noraTheme from '@exhaustive-ui/themes/nora'
import {
  type InterpolatableTranslationObject, provideTranslateLoader, provideTranslateService, TranslateService,
} from '@ngx-translate/core'
import { firstValueFrom } from 'rxjs'
import { type ILocaleItem, localeMap } from '#utils/i18n'
import { I18nTranslateLoader } from '#utils/i18n/I18nLoader'
import { provideAppBaseHref, provideLocalId } from '#utils/providers'
import { appRoutesProviders } from './app.routes'

const noraIndigoTheme: Preset = definePreset(noraTheme, {
  semantic: {
    primary: {
      50: '{indigo.50}',
      100: '{indigo.100}',
      200: '{indigo.200}',
      300: '{indigo.300}',
      400: '{indigo.400}',
      500: '{indigo.500}',
      600: '{indigo.600}',
      700: '{indigo.700}',
      800: '{indigo.800}',
      900: '{indigo.900}',
      950: '{indigo.950}',
    },
  },
})

/**
 * 创建appConfig
 * @param {string} locale - 语言
 * @param {string | undefined} baseHref - 解出来的可能带有语言的baseHref
 * @return {Promise<ApplicationConfig>}
 */
export async function createAppConfig(locale: string = 'en-US', baseHref: string | undefined = undefined): Promise<ApplicationConfig> {
  const _locale: string = Object.hasOwn(localeMap, locale) ? locale : 'en-US'
  const { i18n, ngLocale }: ILocaleItem = await localeMap[_locale]()

  if (ngLocale) {
    registerLocaleData(ngLocale, _locale)
  }

  return {
    providers: [
      provideBrowserGlobalErrorListeners(),
      provideClientHydration(),

      // 路由
      appRoutesProviders,
      provideAppBaseHref(baseHref),

      // i18n
      provideLocalId(_locale, ngLocale),
      provideTranslateService({
        loader: provideTranslateLoader(I18nTranslateLoader),
        lang: _locale,
      }),
      provideAppInitializer((): Promise<InterpolatableTranslationObject> => {
        const translate: TranslateService = inject<TranslateService>(TranslateService)
        return firstValueFrom(translate.use(_locale))
      }),

      // exhaustive-ui
      provideExhaustive({
        translation: i18n,
        locale: _locale,
        theme: {
          preset: noraIndigoTheme,
          options: {
            darkModeSelector: '.exhaustive-ui-dark',
          },
        },
      }),
    ],
  }
}
