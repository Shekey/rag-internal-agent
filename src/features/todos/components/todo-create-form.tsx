'use client'

import { FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import { createTodoFormAction } from '@/features/todos/actions'

interface TodoCreateFormProps {
  onCreate: (title: string) => Promise<void>
  isPending: boolean
}

export default function TodoCreateForm({
  onCreate,
  isPending,
}: TodoCreateFormProps) {
  const t = useTranslations('features.todos')

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const title = (formData.get('title') as string).trim()
    if (!title) return

    try {
      await onCreate(title)
      form.reset()
    } catch (error) {
      console.error('[TodoCreateForm] Failed to create todo:', error)
    }
  }

  return (
    <form
      onSubmit={handleCreate}
      action={createTodoFormAction}
      className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm"
    >
      <input type="hidden" name="userId" value="user-1" />
      <label
        htmlFor="title"
        className="block text-sm font-medium text-gray-700 mb-2"
      >
        {t('whatToDo')}
      </label>
      <div className="flex gap-2">
        <input
          id="title"
          name="title"
          type="text"
          required
          placeholder={t('placeholder')}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          disabled={isPending}
        />
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? t('adding') : t('add')}
        </button>
      </div>
    </form>
  )
}
