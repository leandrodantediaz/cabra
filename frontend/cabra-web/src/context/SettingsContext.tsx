import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { catalogApi } from '../api/catalog'
import type { SiteSettingsDto } from '../types'

const defaults: SiteSettingsDto = {
  whatsAppNumber: '5491121651188',
  whatsAppDisplay: '+54 9 11 2165-1188',
  instagramUrl: 'https://www.instagram.com/cabra.argentina/',
  tikTokUrl: 'https://www.tiktok.com/@cabra.argentina',
  facebookUrl: '',
  mapsUrl: 'https://maps.app.goo.gl/yT9LSbKFtcYTqPzp8',
  mapsEmbed: 'https://maps.google.com/maps?q=-34.6931444,-58.380095&hl=es&z=16&output=embed',
  mapsLabel: 'Elizalde 535, Gerli',
}

interface SettingsContextValue {
  settings: SiteSettingsDto
  loading: boolean
  refresh: () => Promise<void>
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettingsDto>(defaults)
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    try {
      const data = await catalogApi.getSettings()
      setSettings(data)
    } catch {
      /* keep defaults */
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  const value = useMemo(() => ({ settings, loading, refresh }), [settings, loading])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
