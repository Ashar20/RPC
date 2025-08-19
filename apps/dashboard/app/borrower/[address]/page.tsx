'use client'

import { usePrivy } from '@privy-io/react-auth'
import { useParams } from 'next/navigation'
import { Navigation } from '@/components/layout/Navigation'
import { BorrowerDetail } from '@/components/borrower/BorrowerDetail'

export default function BorrowerDetailPage() {
  const { authenticated, ready } = usePrivy()
  const params = useParams()
  const address = params.address as string

  if (!ready || !authenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <BorrowerDetail address={address} />
      </main>
    </div>
  )
}
