'use client'

import React from 'react'
import { useWallet } from '@/hooks/useWallet'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { 
  Wallet, 
  Ticket, 
  BarChart3, 
  Settings,
  CheckCircle,
  AlertCircle
} from 'lucide-react'

export default function HomePage() {
  const { connected, address, connect, isPetraAvailable } = useWallet()

  return (
    <div className="container mx-auto px-4 pt-24 pb-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Royaltix</h1>
        <p className="text-xl text-gray-600 mb-8">
          Decentralized Movie Ticketing with Dynamic Resale Tracking
        </p>
        
        {/* Wallet Status */}
        <div className="max-w-md mx-auto mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-center space-x-2">
                <Wallet className="h-6 w-6" />
                <span>Wallet Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isPetraAvailable ? (
                <div className="flex items-center space-x-2 text-red-600">
                  <AlertCircle className="h-5 w-5" />
                  <span>Petra Wallet not installed</span>
                </div>
              ) : connected ? (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="h-5 w-5" />
                    <span>Connected to Petra Wallet</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Address: {address?.slice(0, 6)}...{address?.slice(-4)}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-yellow-600">
                    <AlertCircle className="h-5 w-5" />
                    <span>Petra Wallet available but not connected</span>
                  </div>
                  <Button onClick={connect} className="w-full">
                    <Wallet className="h-4 w-4 mr-2" />
                    Connect Wallet
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <Link href="/market">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Ticket className="h-6 w-6" />
                <span>Marketplace</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Browse and purchase movie tickets with real-time blockchain data.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/tickets">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Wallet className="h-6 w-6" />
                <span>My Tickets</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                View your tickets, QR codes, and manage resales.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-6 w-6" />
                <span>Dashboard</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Real-time analytics and event tracking for creators.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-6 w-6" />
                <span>Admin Panel</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Create and manage movies, set prices, and control availability.
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* How to Use */}
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>How to Get Started</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <h3 className="font-semibold">Install Petra Wallet</h3>
                  <p className="text-gray-600">
                    Download and install Petra Wallet from{' '}
                    <a href="https://petra.app/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      https://petra.app/
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <h3 className="font-semibold">Connect Your Wallet</h3>
                  <p className="text-gray-600">
                    Click "Connect Wallet" in the navigation bar to connect your Petra wallet.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <h3 className="font-semibold">Create Movies (Admin)</h3>
                  <p className="text-gray-600">
                    Use the Admin Panel to create movies and set ticket prices.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                  4
                </div>
                <div>
                  <h3 className="font-semibold">Purchase Tickets</h3>
                  <p className="text-gray-600">
                    Browse the Marketplace and purchase tickets with your connected wallet.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                  5
                </div>
                <div>
                  <h3 className="font-semibold">Track Analytics</h3>
                  <p className="text-gray-600">
                    View real-time analytics and track all ticket events in the Dashboard.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
