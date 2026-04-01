'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  useTodos,
  useCreateTodo,
  useToggleTodo,
  useDeleteTodo,
  useTodoStats,
} from '@/features/todos/hooks/use-todos'
import TodoStats from '@/features/todos/components/todo-stats'
import TodoStatsSkeleton from '@/features/todos/components/todo-stats-skeleton'
import TodoCreateForm from '@/features/todos/components/todo-create-form'
import TodoList from '@/features/todos/components/todo-list'
import ArchitectureInfo from '@/features/todos/components/architecture-info'
import QueryErrorAlert from '@/components/ui/query-error-alert'

type FilterTab = 'all' | 'active' | 'completed'

export default function TodosPage() {
  const t = useTranslations('pages.todos')
  const { user } = useAuth()
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all')

  const filters =
    activeFilter === 'all' ? undefined : { completed: activeFilter === 'completed' }

  const { data: todos = [], isLoading, error, refetch } = useTodos(filters)
  const { data: stats, isLoading: isStatsLoading } = useTodoStats()

  const createTodo = useCreateTodo()
  const toggleTodo = useToggleTodo()
  const deleteTodo = useDeleteTodo()

  const handleCreate = async (title: string) => {
    await createTodo.mutateAsync({
      title,
      userId: user?.email ?? '',
      completed: false,
    })
  }

  const filterLabels: Record<FilterTab, string> = {
    all: t('filterAll'),
    active: t('filterActive'),
    completed: t('filterCompleted'),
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

        {isStatsLoading ? (
          <TodoStatsSkeleton />
        ) : stats ? (
          <TodoStats stats={stats} />
        ) : null}

        <TodoCreateForm onCreate={handleCreate} isPending={createTodo.isPending} />

        <div className="flex gap-2 border border-gray-200 rounded-lg p-1 bg-white">
          {(['all', 'active', 'completed'] as FilterTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                activeFilter === tab
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {filterLabels[tab]}
            </button>
          ))}
        </div>

        {error ? (
          <QueryErrorAlert
            error={error}
            retry={refetch}
            fallbackMessage={t('failedToLoad')}
          />
        ) : (
          <TodoList
            todos={todos}
            isLoading={isLoading}
            onToggle={id => toggleTodo.mutate(id)}
            onDelete={id => deleteTodo.mutate(id)}
            pendingToggleId={toggleTodo.isPending ? toggleTodo.variables : null}
            pendingDeleteId={deleteTodo.isPending ? deleteTodo.variables : null}
          />
        )}

        <ArchitectureInfo />
      </div>
    </div>
  );
}
