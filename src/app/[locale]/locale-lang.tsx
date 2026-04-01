'use client'

import { useEffect } from 'react'

interface LocaleLangProps {
  locale: string
}

export function LocaleLang({ locale }: LocaleLangProps) {
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  return null
}
