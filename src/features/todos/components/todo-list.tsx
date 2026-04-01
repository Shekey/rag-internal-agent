'use client'

import { useTranslations } from 'next-intl'
import type { Todo } from '@/features/todos/domain'

interface TodoListProps {
  todos: Todo[]
  isLoading: boolean
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  pendingToggleId: string | null
  pendingDeleteId: string | null
}

export default function TodoList({
  todos,
  isLoading,
  onToggle,
  onDelete,
  pendingToggleId,
  pendingDeleteId,
}: TodoListProps) {
  const t = useTranslations('features.todos')
  return (
    <div className="space-y-2">
      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : todos.length > 0 ? (
        todos.map((todo) => (
          <div
            key={todo.id}
            className="flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => onToggle(todo.id)}
              disabled={todo.id === pendingToggleId}
              className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary cursor-pointer disabled:opacity-50"
            />

            <span
              className={`flex-1 ${
                todo.completed ? 'line-through text-gray-400' : 'text-gray-900'
              }`}
            >
              {todo.title}
            </span>

            <button
              onClick={() => onDelete(todo.id)}
              disabled={todo.id === pendingDeleteId}
              className="px-3 py-1 text-sm text-error hover:bg-error/10 rounded transition-colors disabled:opacity-50"
            >
              {t('delete')}
            </button>
          </div>
        ))
      ) : (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">{t('noTodos')}</p>
          <p className="text-sm text-gray-400 mt-1">{t('createFirst')}</p>
        </div>
      )}
    </div>
  )
}
