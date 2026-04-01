'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { getCreateContactSchema } from '@/features/contacts/validation'
import type { CreateContactInput } from '@/features/contacts/domain'
import { createContactFormAction } from '@/features/contacts/actions'
import { cn } from '@/services/utils'

interface ContactFormProps {
  onSubmit: (data: CreateContactInput) => Promise<void>
  isPending: boolean
}

const ROLE_VALUES = ['Client', 'Vendor', 'Partner'] as const

export default function ContactForm({ onSubmit, isPending }: ContactFormProps) {
  const t = useTranslations('features.contacts')
  const tValidation = useTranslations('feedback.validation')
  const CreateContactSchemaT = getCreateContactSchema((key) => tValidation(key))

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(CreateContactSchemaT),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: '' as 'Client' | 'Vendor' | 'Partner',
      notes: '',
    },
  })

  const handleFormSubmit = async (data: {
    name: string
    email: string
    phone: string
    role: string
    notes: string
  }) => {
    try {
      await onSubmit(data as CreateContactInput)
      reset()
    } catch (error) {
      console.error('[ContactForm] Failed to create contact:', error)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      action={createContactFormAction}
      className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 space-y-4"
    >
      <h2 className="text-lg font-semibold text-gray-900">{t('addContact')}</h2>

      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {t('name')}
        </label>
        <input
          id="name"
          type="text"
          required
          {...register('name')}
          className={cn(
            'w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
            errors.name ? 'border-error' : 'border-gray-300'
          )}
        />
        {errors.name && (
          <p className="text-sm text-error mt-1">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {t('email')}
        </label>
        <input
          id="email"
          type="email"
          required
          {...register('email')}
          className={cn(
            'w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
            errors.email ? 'border-error' : 'border-gray-300'
          )}
        />
        {errors.email && (
          <p className="text-sm text-error mt-1">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="phone"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {t('phone')}
        </label>
        <input
          id="phone"
          type="text"
          {...register('phone')}
          className={cn(
            'w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
            errors.phone ? 'border-error' : 'border-gray-300'
          )}
        />
        {errors.phone && (
          <p className="text-sm text-error mt-1">{errors.phone.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="role"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {t('role')}
        </label>
        <select
          id="role"
          required
          {...register('role')}
          className={cn(
            'w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white',
            errors.role ? 'border-error' : 'border-gray-300'
          )}
        >
          <option value="" disabled>
            {t('selectRole')}
          </option>
          {ROLE_VALUES.map((value) => (
            <option key={value} value={value}>
              {t(value.toLowerCase() as 'client' | 'vendor' | 'partner')}
            </option>
          ))}
        </select>
        {errors.role && (
          <p className="text-sm text-error mt-1">{errors.role.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="notes"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {t('notes')}
        </label>
        <textarea
          id="notes"
          rows={3}
          {...register('notes')}
          className={cn(
            'w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
            errors.notes ? 'border-error' : 'border-gray-300'
          )}
        />
        {errors.notes && (
          <p className="text-sm text-error mt-1">{errors.notes.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending || isSubmitting}
        className="w-full px-4 py-2 bg-primary text-white font-medium rounded-md shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending || isSubmitting ? t('saving') : t('addContactButton')}
      </button>
    </form>
  )
}
