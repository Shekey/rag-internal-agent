'use client'

import { useTranslations } from 'next-intl'
import { useContacts, useCreateContact } from '@/features/contacts/hooks/use-contacts'
import ContactForm from '@/features/contacts/components/contact-form'
import ContactList from '@/features/contacts/components/contact-list'
import QueryErrorAlert from '@/components/ui/query-error-alert'

export default function ContactsPage() {
  const t = useTranslations('pages.contacts')
  const { data: contacts = [], isLoading, error, refetch } = useContacts()
  const createContact = useCreateContact()

  const handleSubmit = async (
    data: Parameters<typeof createContact.mutateAsync>[0]
  ) => {
    await createContact.mutateAsync(data)
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {t('pageTitle')}
          </h1>
          <p className="text-gray-600">{t('subtitle')}</p>
        </div>

        <ContactForm onSubmit={handleSubmit} isPending={createContact.isPending} />

        <h2 className="text-xl font-semibold text-gray-900">{t('listTitle')}</h2>

        {error ? (
          <QueryErrorAlert
            error={error}
            retry={refetch}
            fallbackMessage={t('failedToLoad')}
          />
        ) : (
          <ContactList contacts={contacts} isLoading={isLoading} />
        )}
      </div>
    </div>
  );
}
