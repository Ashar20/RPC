'use client'

import { usePrivy } from '@privy-io/react-auth'
import { Navigation } from '@/components/layout/Navigation'
import { Settings } from '@/components/settings/Settings'

export default function SettingsPage() {
  const { authenticated, ready } = usePrivy()

  if (!ready || !authenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            ⚙️ Bot Settings
          </h1>
          <p className="text-gray-600">
            Configure the lifeguard's safety parameters and monitoring preferences
          </p>
        </div>
        <Settings />
      </main>
    </div>
  )
}
