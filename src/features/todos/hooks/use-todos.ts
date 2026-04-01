'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'
import { AppError } from '@/services/error'
import {
  createTodo,
  deleteTodo,
  getTodos,
  toggleTodo,
  getTodoStats,
} from '../actions'
import type { Todo, CreateTodoInput } from '../domain'

export function useTodos(filters?: { userId?: string; completed?: boolean }) {
  return useQuery<Todo[]>({
    queryKey: ['todos', filters?.userId, filters?.completed],
    queryFn: () =>
      getTodos(
        filters
          ? { user_id: filters.userId, completed: filters.completed }
          : undefined
      ),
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

export function useTodoStats(userId?: string) {
  return useQuery<{ total: number; completed: number; pending: number }>({
    queryKey: ['todos', 'stats', userId],
    queryFn: () => getTodoStats(userId),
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

export function useCreateTodo() {
  const queryClient = useQueryClient()
  const t = useTranslations('feedback.toasts')

  return useMutation<Todo, Error, CreateTodoInput>({
    mutationFn: createTodo,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
      toast.success(t('todoCreated'))
    },

    onError: (err) => {
      console.error('[useCreateTodo] Failed to create todo:', err)
      toast.error(t('todoCreateFailed'), {
        description: err.message || t('pleaseTryAgain'),
      })
    },
  })
}

export function useToggleTodo() {
  const queryClient = useQueryClient()
  const t = useTranslations('feedback.toasts')

  return useMutation<Todo, Error, string>({
    mutationFn: toggleTodo,

    onMutate: (id) => {
      queryClient.setQueriesData<Todo[]>(
        { queryKey: ['todos'] },
        (old) =>
          Array.isArray(old)
            ? old.map((todo) =>
                todo.id === id
                  ? { ...todo, completed: !todo.completed }
                  : todo
              )
            : old
      )
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
      toast.success(t('todoUpdated'))
    },

    onError: (err) => {
      console.error('[useToggleTodo] Failed to update todo:', err)
      queryClient.invalidateQueries({ queryKey: ['todos'] })
      toast.error(t('todoUpdateFailed'), {
        description: err.message || t('pleaseTryAgain'),
      })
    },
  })
}

export function useDeleteTodo() {
  const queryClient = useQueryClient()
  const t = useTranslations('feedback.toasts')

  return useMutation<void, Error, string>({
    mutationFn: deleteTodo,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
      toast.success(t('todoDeleted'))
    },

    onError: (err) => {
      console.error('[useDeleteTodo] Failed to delete todo:', err)
      toast.error(t('todoDeleteFailed'), {
        description: err.message || t('pleaseTryAgain'),
      })
    },
  })
}
