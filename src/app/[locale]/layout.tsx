import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/services/i18n/routing'
import { Providers } from '@/app/providers'
import Nav from '@/components/ui/nav'
import { LocaleLang } from './locale-lang'

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

function isSupportedLocale(
  locales: readonly string[],
  value: string
): value is (typeof locales)[number] {
  return locales.includes(value)
}

export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export const metadata: Metadata = {
  title: 'Minimal Clean Architecture',
  description: 'Next.js 15 with clean architecture, Zod, and TanStack Query',
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params
  if (!isSupportedLocale(routing.locales, locale)) {
    notFound()
  }
  setRequestLocale(locale)
  const messages = await getMessages()
  return (
    <>
      <LocaleLang locale={locale} />
      <NextIntlClientProvider messages={messages}>
        <Providers>
          <Nav />
          {children}
        </Providers>
      </NextIntlClientProvider>
    </>
  )
}
