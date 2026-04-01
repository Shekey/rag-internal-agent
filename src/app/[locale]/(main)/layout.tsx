import { redirect } from '@/services/i18n/navigation'
import { getLocale } from 'next-intl/server'
import { getSessionUser } from '@/services/session'
import { getPath } from '@/services/route-config'

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSessionUser()
  if (!user) {
    const locale = await getLocale()
    return redirect({ href: getPath('LOGIN'), locale })
  }
  return <main>{children}</main>
}
