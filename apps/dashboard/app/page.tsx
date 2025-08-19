'use client'

import { usePrivy } from '@privy-io/react-auth'
import { LoginButton } from '@/components/auth/LoginButton'
import { UserMenu } from '@/components/auth/UserMenu'
import { Overview } from '@/components/dashboard/Overview'
import { Navigation } from '@/components/layout/Navigation'

export default function HomePage() {
  const { authenticated, ready } = usePrivy()

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-6xl font-bold text-gray-900">
              🎠 Seesaw Contact Book
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Monitor HyperEVM borrowers like kids on a playground. 
              Watch their health factors tilt like seesaws and be the lifeguard who catches them when they fall.
            </p>
          </div>
          <div className="space-y-4">
            <LoginButton />
            <p className="text-sm text-gray-500">
              Connect your wallet to access the playground
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <Overview />
      </main>
    </div>
  )
}
