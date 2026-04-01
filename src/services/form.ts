import type { FieldErrors, FieldValues } from 'react-hook-form'

export function getErrorMessages<T extends FieldValues>(errors: FieldErrors<T>): string[] {
  return Object.entries(errors).flatMap(([, err]) => {
    const msg = err?.message
    return typeof msg === 'string' ? [msg] : []
  })
}

export function fieldMessage(err: unknown): string {
  if (!err || typeof err !== 'object') return ''
  const { message } = err as { message?: unknown }
  return typeof message === 'string' ? message : ''
}
