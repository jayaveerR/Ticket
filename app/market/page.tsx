'use client'

import React, { useState, useEffect } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { ticketService, Movie } from '@/lib/blockchain'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  MapPin, 
  Calendar, 
  Users, 
  DollarSign,
  Wallet,
  Loader2,
  ShoppingCart
} from 'lucide-react'
import { format } from 'date-fns'
import { AptosAccount } from 'aptos'

export default function MarketPage() {
  const { connected, address, connect, signAndSubmitTransaction } = useWallet()
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [purchasing, setPurchasing] = useState<number | null>(null)

  // Load movies from blockchain
  const loadMovies = async () => {
    if (!connected || !address) return
    
    try {
      setLoading(true)
      setError(null)
      const moviesData = await ticketService.getMovies(address)
      setMovies(moviesData)
    } catch (err) {
      console.error('Failed to load movies:', err)
      setError('Failed to load movies from blockchain')
    } finally {
      setLoading(false)
    }
  }

  // Load movies when wallet connects
  useEffect(() => {
    if (connected && address) {
      loadMovies()
    }
  }, [connected, address])

  // Purchase ticket
  const handlePurchase = async (movie: Movie) => {
    if (!connected || !address) {
      alert('Please connect your wallet first')
      return
    }
    
    try {
      setPurchasing(movie.id)
      
      // Generate a unique seat ID
      const seatId = `S${movie.id}-R${Math.floor(Math.random() * 10) + 1}-C${Math.floor(Math.random() * 20) + 1}`
      
      // Create AptosAccount from private key (for demo purposes)
      const privateKeyBytes = new Uint8Array(32)
      crypto.getRandomValues(privateKeyBytes)
      const account = new AptosAccount(privateKeyBytes)

      const txHash = await ticketService.mintTicket(
        account,
        movie.id,
        seatId,
        address
      )
      
      console.log('Ticket purchased successfully:', txHash)
      
      // Reload movies to update available seats
      await loadMovies()
      
      alert('Ticket purchased successfully! (Demo mode - transaction simulated)')
    } catch (err) {
      console.error('Failed to purchase ticket:', err)
      alert('Failed to purchase ticket. Please try again.')
    } finally {
      setPurchasing(null)
    }
  }

  const filteredMovies = movies.filter(movie => {
    const q = query.toLowerCase()
    return q
      ? movie.title.toLowerCase().includes(q) || 
        movie.description.toLowerCase().includes(q)
      : true
  })

  if (!connected) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-md mx-auto text-center">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-center space-x-2">
                <Wallet className="h-6 w-6" />
                <span>Connect Wallet</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Please connect your Petra wallet to browse and purchase tickets.
              </p>
              <Button onClick={connect} className="w-full">
                <Wallet className="h-4 w-4 mr-2" />
                Connect Petra Wallet
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 pt-24 pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Movie Marketplace</h1>
        <p className="text-gray-600">
          Browse and purchase movie tickets. Connected as: {address?.slice(0, 6)}...{address?.slice(-4)}
        </p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search movies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {loading && (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading movies from blockchain...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadMovies}>Retry</Button>
        </div>
      )}

      {!loading && !error && movies.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No movies available.</p>
            <p className="text-sm text-gray-500">Create movies in the admin panel to see them here.</p>
          </CardContent>
        </Card>
      )}

      {!loading && !error && filteredMovies.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMovies.map((movie) => (
            <Card key={movie.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{movie.title}</CardTitle>
                    <Badge variant={movie.is_active ? 'default' : 'secondary'} className="mb-2">
                      {movie.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    <p className="text-sm text-gray-600 line-clamp-2">{movie.description}</p>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">{movie.price} APT</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span>{movie.available_seats} / {movie.total_seats} seats available</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span>Royaltix Theater</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>2024-01-15 19:00</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  onClick={() => handlePurchase(movie)}
                  disabled={!movie.is_active || movie.available_seats === 0 || purchasing === movie.id}
                >
                  {purchasing === movie.id ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Purchasing...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {movie.available_seats === 0 ? 'Sold Out' : 'Purchase Ticket'}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && !error && filteredMovies.length === 0 && movies.length > 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">No movies match your search.</p>
        </div>
      )}
    </div>
  )
}

