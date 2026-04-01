import { redirect } from '@/services/i18n/navigation'
import { getLocale } from 'next-intl/server'
import { getSessionUser } from '@/services/session'
import { getPath } from '@/services/route-config'
import { authRepository } from '@/features/auth/domain'

export default async function MembersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const sessionUser = await getSessionUser()
  if (!sessionUser) {
    const locale = await getLocale()
    return redirect({ href: getPath('LOGIN'), locale })
  }
  const user = await authRepository.findById(sessionUser.userId)
  if (!user?.hasMembership) {
    const locale = await getLocale()
    return redirect({ href: getPath('HOME'), locale })
  }
  return <main>{children}</main>
}
