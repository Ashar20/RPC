'use client'

import { usePrivy } from '@privy-io/react-auth'
import { useWallets } from '@privy-io/react-auth'
import { Button } from '@/components/ui/Button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/DropdownMenu'
import { Avatar, AvatarFallback } from '@/components/ui/Avatar'
import { Copy, LogOut, Wallet, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { toast } from '@/hooks/useToast'

export function UserMenu() {
  const { user, logout, authenticated } = usePrivy()
  const { wallets } = useWallets()
  const [copied, setCopied] = useState(false)

  if (!authenticated || !user) return null

  const wallet = wallets[0]
  const address = wallet?.address || user.wallet?.address
  const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Unknown'

  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      toast({
        title: "Address copied!",
        description: "Wallet address copied to clipboard",
      })
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const openExplorer = () => {
    if (address) {
      window.open(`https://explorer.hyperliquid-testnet.xyz/address/${address}`, '_blank')
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">
              {user.email?.charAt(0).toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <div className="flex items-center justify-start gap-2 p-2">
          <div className="flex flex-col space-y-1 leading-none">
            {user.email && (
              <p className="font-medium leading-none">{user.email}</p>
            )}
            <p className="w-[200px] truncate text-sm leading-none text-muted-foreground">
              {shortAddress}
            </p>
          </div>
        </div>
        <DropdownMenuItem onClick={copyAddress}>
          <Copy className="mr-2 h-4 w-4" />
          <span>{copied ? 'Copied!' : 'Copy address'}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={openExplorer}>
          <ExternalLink className="mr-2 h-4 w-4" />
          View on explorer
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Wallet className="mr-2 h-4 w-4" />
          Fund testnet
        </DropdownMenuItem>
        <DropdownMenuItem onClick={logout} className="text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
