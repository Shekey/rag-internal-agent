'use client'

import { useTranslations } from 'next-intl'
import { AppError } from '@/services/error'

interface QueryErrorAlertProps {
  error: Error | AppError | null | undefined
  retry?: () => void
  fallbackMessage?: string
}

export default function QueryErrorAlert({
  error,
  retry,
  fallbackMessage,
}: QueryErrorAlertProps) {
  const t = useTranslations('shared.queryError')
  const message = fallbackMessage ?? t('failedToLoad')

  if (!error) return null

  const appError = error instanceof AppError ? error : null

  const getMessage = () => {
    if (appError) {
      switch (appError.code) {
        case 'CONFIGURATION':
          return t('configuration')
        case 'NETWORK':
          return t('network')
        case 'NOT_FOUND':
          return t('notFound')
        case 'VALIDATION':
          return t('validation')
        default:
          return appError.message
      }
    }
    return error.message || message
  }

  const showRetry = retry && appError?.code !== 'NOT_FOUND'

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <span
          className="text-red-600 shrink-0 mt-0.5 text-xl"
          aria-label="Error"
        >
          ⚠️
        </span>
        <div className="flex-1">
          <h3 className="text-sm font-medium text-red-800">{message}</h3>
          <p className="text-sm text-red-700 mt-1">{getMessage()}</p>
          {showRetry && (
            <button
              onClick={retry}
              className="mt-3 inline-flex items-center gap-2 text-sm text-red-700 hover:text-red-800 font-medium"
            >
              <span className="text-base">↻</span>
              {t('tryAgain')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
