import { createContext, useContext, useState, useEffect } from 'react'

type Language = 'hi' | 'en'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language') || localStorage.getItem('lang')
    return (saved as Language) || 'hi'
  })

  useEffect(() => {
    // Listen for language change events from i18n.ts
    const handleLanguageChange = () => {
      const saved = localStorage.getItem('language') || localStorage.getItem('lang')
      const newLang = (saved as Language) || 'hi'
      setLanguageState(newLang)
    }

    window.addEventListener('languageChange', handleLanguageChange)
    return () => window.removeEventListener('languageChange', handleLanguageChange)
  }, [])

  const handleSetLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('language', lang)
    localStorage.setItem('lang', lang)
    // Trigger re-render across the app
    window.dispatchEvent(new Event('languageChange'))
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}
