import { getRequestConfig } from 'next-intl/server'
import { routing } from './routing'

function isSupportedLocale(
  locales: readonly string[],
  value: string | undefined
): value is (typeof locales)[number] {
  return typeof value === 'string' && locales.includes(value)
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = isSupportedLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale

  const messages = (
    await import(`@/services/i18n/messages/${locale}.json`)
  ).default as Record<string, unknown>

  return {
    locale,
    messages,
  }
})
