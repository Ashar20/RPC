'use client'

import { usePrivy } from '@privy-io/react-auth'
import { Button } from '@/components/ui/Button'

export function LoginButton() {
  const { login } = usePrivy()

  return (
    <Button 
      onClick={login}
      size="lg"
      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
    >
      🚀 Enter the Playground
    </Button>
  )
}
