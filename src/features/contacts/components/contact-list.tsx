'use client'

import { useTranslations } from 'next-intl'
import type { Contact } from '@/features/contacts/domain'

interface ContactListProps {
  contacts: Contact[]
  isLoading: boolean
}

const roleBadgeColors: Record<string, string> = {
  Client: 'bg-blue-100 text-blue-800',
  Vendor: 'bg-green-100 text-green-800',
  Partner: 'bg-purple-100 text-purple-800',
}

export default function ContactList({ contacts, isLoading }: ContactListProps) {
  const t = useTranslations('features.contacts')

  const getRoleLabel = (role: string) => {
    const key = role.toLowerCase() as 'client' | 'vendor' | 'partner'
    return t(key)
  }

  return (
    <div className="space-y-3">
      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : contacts.length > 0 ? (
        <>
          <h3 className="text-sm font-medium text-gray-500">
            {t('contactCount', { count: contacts.length })}
          </h3>
          <div className="grid gap-3">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900">
                    {contact.name}
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      roleBadgeColors[contact.role] ??
                      'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {getRoleLabel(contact.role)}
                  </span>
                </div>

                <p className="text-sm text-gray-600">{contact.email}</p>

                {contact.phone && (
                  <p className="text-sm text-gray-600">{contact.phone}</p>
                )}

                {contact.notes && (
                  <p className="text-sm text-gray-500 italic mt-1">
                    {contact.notes}
                  </p>
                )}

                <p className="text-xs text-gray-400 mt-2">
                  {t('added', {
                    date: new Date(contact.createdAt).toLocaleDateString(),
                  })}
                </p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">{t('noContacts')}</p>
          <p className="text-sm text-gray-400 mt-1">{t('addFirstContact')}</p>
        </div>
      )}
    </div>
  )
}
