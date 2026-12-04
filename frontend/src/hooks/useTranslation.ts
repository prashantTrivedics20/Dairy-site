import { useLanguage } from '../contexts/LanguageContext'
import { t } from '../lib/i18n'
import type { TranslationKey } from '../lib/i18n'
import { useEffect, useState } from 'react'

/**
 * Custom hook for reactive translations
 * Returns a translate function that reactively updates when language changes
 */
export function useTranslation() {
  const { language } = useLanguage()
  const [, forceUpdate] = useState({})

  // Force re-render when language changes
  useEffect(() => {
    const handleLanguageChange = () => {
      forceUpdate({})
    }

    window.addEventListener('languageChange', handleLanguageChange)
    return () => window.removeEventListener('languageChange', handleLanguageChange)
  }, [])

  const translate = (key: TranslationKey): string => {
    return t(key, language)
  }

  return {
    t: translate,
    language,
  }
}
