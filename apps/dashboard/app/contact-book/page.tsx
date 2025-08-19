'use client'

import { usePrivy } from '@privy-io/react-auth'
import { Navigation } from '@/components/layout/Navigation'
import { ContactBook } from '@/components/contact-book/ContactBook'

export default function ContactBookPage() {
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
            🎠 Seesaw Contact Book
          </h1>
          <p className="text-gray-600">
            Watch the kids (borrowers) on their seesaws (health factors). 
            The lifeguard (bot) is ready to catch them when they fall!
          </p>
        </div>
        <ContactBook />
      </main>
    </div>
  )
}
