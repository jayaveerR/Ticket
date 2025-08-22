'use client'

import React, { useState, useEffect } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { ticketService, Movie } from '@/lib/blockchain'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Wallet,
  Film,
  Users,
  DollarSign
} from 'lucide-react'
import { AptosAccount } from 'aptos'

export default function AdminPage() {
  const { connected, address, connect, signAndSubmitTransaction } = useWallet()
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Form state for creating/editing movies
  const [showForm, setShowForm] = useState(false)
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    totalSeats: '',
  })
  const [creating, setCreating] = useState(false)

  // Load movies from blockchain
  const loadMovies = async () => {
    if (!connected || !address) return
    
    try {
      setLoading(true)
      const moviesData = await ticketService.getMovies(address)
      setMovies(moviesData)
    } catch (err) {
      console.error('Failed to load movies:', err)
      setError('Failed to load movies from blockchain')
    } finally {
      setLoading(false)
    }
  }

  // Create movie
  const createMovie = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!connected || !address) {
      alert('Please connect your wallet first')
      return
    }

    try {
      setCreating(true)
      setError(null)
      
      // Create AptosAccount from private key (for demo purposes)
      // In production, you would use the connected wallet's account
      const privateKeyBytes = new Uint8Array(32)
      crypto.getRandomValues(privateKeyBytes)
      const account = new AptosAccount(privateKeyBytes)
      
      const txHash = await ticketService.createMovie(
        account,
        formData.title,
        formData.description,
        formData.price,
        formData.totalSeats
      )
      
      console.log('Movie created successfully:', txHash)
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        price: 0,
        totalSeats: 0
      })
      
      // Reload movies
      await loadMovies()
      
      alert('Movie created successfully! (Demo mode - transaction simulated)')
    } catch (err) {
      console.error('Failed to create movie:', err)
      setError('Failed to create movie. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  // Edit movie
  const editMovie = (movie: Movie) => {
    setEditingMovie(movie)
    setFormData({
      title: movie.title,
      description: movie.description,
      price: movie.price.toString(),
      totalSeats: movie.total_seats.toString(),
    })
    setShowForm(true)
  }

  // Delete movie
  const deleteMovie = async (movieId: number) => {
    if (!connected || !address) return
    
    if (!confirm('Are you sure you want to delete this movie?')) return

    try {
      setLoading(true)
      // Note: You would need to add a delete_movie function to your Move contract
      // For now, we'll just show a message
      alert('Delete functionality would be implemented in the Move contract')
    } catch (err) {
      console.error('Failed to delete movie:', err)
      setError('Failed to delete movie')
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
                Please connect your Petra wallet to access the admin panel.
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
        <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
        <p className="text-gray-600">
          Manage your movies and ticket sales. Connected as: {address?.slice(0, 6)}...{address?.slice(-4)}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Movies</CardTitle>
            <Film className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{movies.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Movies</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {movies.filter(m => m.is_active).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Seats</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {movies.reduce((sum, m) => sum + m.total_seats, 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {movies.reduce((sum, m) => sum + (m.price * m.total_seats), 0)} APT
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Movie Button */}
      <div className="mb-6">
        <Button 
          onClick={() => setShowForm(true)} 
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Create New Movie</span>
        </Button>
      </div>

      {/* Create/Edit Movie Form */}
      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-gray-900">
              {editingMovie ? 'Edit Movie' : 'Create New Movie'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createMovie} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Movie Title</label>
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter movie title"
                  required
                  className="text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter movie description"
                  required
                  className="text-gray-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price (APT)</label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="50"
                    required
                    className="text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Total Seats</label>
                  <Input
                    type="number"
                    value={formData.totalSeats}
                    onChange={(e) => setFormData(prev => ({ ...prev, totalSeats: e.target.value }))}
                    placeholder="100"
                    required
                    className="text-gray-900"
                  />
                </div>
              </div>

              {error && (
                <div className="text-red-600 text-sm">{error}</div>
              )}

              <div className="flex space-x-2">
                <Button type="submit" disabled={loading || creating}>
                  {loading || creating ? 'Creating...' : (editingMovie ? 'Update Movie' : 'Create Movie')}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setShowForm(false)
                    setEditingMovie(null)
                    setFormData({ title: '', description: '', price: 0, totalSeats: 0 })
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Movies List */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Your Movies</h2>
        
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading movies...</p>
          </div>
        )}

        {!loading && movies.length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <Film className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No movies created yet.</p>
              <p className="text-sm text-gray-500">Create your first movie to get started!</p>
            </CardContent>
          </Card>
        )}

        {!loading && movies.map((movie) => (
          <Card key={movie.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-xl font-semibold">{movie.title}</h3>
                    <Badge variant={movie.is_active ? 'default' : 'secondary'}>
                      {movie.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  
                  <p className="text-gray-600 mb-4">{movie.description}</p>
                  
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Price:</span> {movie.price} APT
                    </div>
                    <div>
                      <span className="font-medium">Seats:</span> {movie.available_seats}/{movie.total_seats}
                    </div>
                    <div>
                      <span className="font-medium">Revenue:</span> {(movie.total_seats - movie.available_seats) * movie.price} APT
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => editMovie(movie)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteMovie(movie.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
