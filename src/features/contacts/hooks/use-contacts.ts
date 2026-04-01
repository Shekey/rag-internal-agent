'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'
import { AppError } from '@/services/error'
import { getContacts, createContact } from '../actions'
import type { Contact, CreateContactInput } from '../domain'

export function useContacts() {
  return useQuery<Contact[]>({
    queryKey: ['contacts'],
    queryFn: () => getContacts(),
    retry: (failureCount, error) => {
      if (
        error instanceof AppError &&
        ['VALIDATION', 'NOT_FOUND'].includes(error.code)
      ) {
        return false
      }
      return failureCount < 2
    },
  })
}

export function useCreateContact() {
  const queryClient = useQueryClient()
  const t = useTranslations('feedback.toasts')

  return useMutation<Contact, Error, CreateContactInput>({
    mutationFn: createContact,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
      toast.success(t('contactCreated'))
    },

    onError: (err) => {
      console.error('[useCreateContact] Failed to create contact:', err)
      toast.error(t('contactCreateFailed'), {
        description: err.message || t('pleaseTryAgain'),
      })
    },
  })
}
