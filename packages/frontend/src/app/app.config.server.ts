import { type ApplicationConfig, mergeApplicationConfig } from '@angular/core'
import { provideServerRendering, withRoutes } from '@angular/ssr'
import { createAppConfig } from './app.config'
import { serverRoutes } from './app.routes.server'

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
  ],
}

/**
 * 创建SSR的appConfig
 * @param {string} locale - 语言
 * @param {string | undefined} baseHref - 解出来的可能带有语言的baseHref
 * @return {Promise<ApplicationConfig>}
 */
export async function createServerAppConfig(locale: string = 'en-US', baseHref: string | undefined = undefined): Promise<ApplicationConfig> {
  const appConfig: ApplicationConfig = await createAppConfig(locale, baseHref)
  return mergeApplicationConfig(appConfig, serverConfig)
}
