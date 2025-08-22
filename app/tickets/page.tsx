'use client'

import React, { useState, useEffect } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { ticketService, Ticket } from '@/lib/blockchain'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  QrCode, 
  RefreshCw, 
  Wallet, 
  Loader2,
  Eye,
  DollarSign,
  Calendar,
  MapPin,
  Users
} from 'lucide-react'
import { format } from 'date-fns'
import { AptosAccount } from 'aptos'

export default function TicketsPage() {
  const { connected, address, connect, signAndSubmitTransaction } = useWallet()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Resale modal state
  const [showResaleModal, setShowResaleModal] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [resalePrice, setResalePrice] = useState('')
  const [buyerAddress, setBuyerAddress] = useState('')
  const [resaleLoading, setResaleLoading] = useState(false)

  // Load user's tickets
  const loadTickets = async () => {
    if (!connected || !address) return
    
    try {
      setLoading(true)
      setError(null)
      
      // For demo purposes, we'll use a creator address
      // In production, you'd get tickets by owner
      const creatorAddress = address // This would be the contract owner
      const ticketsData = await ticketService.getTicketsByOwner(creatorAddress, address)
      setTickets(ticketsData)
    } catch (err) {
      console.error('Failed to load tickets:', err)
      setError('Failed to load tickets from blockchain')
    } finally {
      setLoading(false)
    }
  }

  // Load tickets when wallet connects
  useEffect(() => {
    if (connected && address) {
      loadTickets()
    }
  }, [connected, address])

  // Handle resale
  const handleResale = async () => {
    if (!selectedTicket || !resalePrice || !buyerAddress) {
      alert('Please fill in all fields')
      return
    }
    
    try {
      setResaleLoading(true)
      
      // Create AptosAccount from private key (for demo purposes)
      const privateKeyBytes = new Uint8Array(32)
      crypto.getRandomValues(privateKeyBytes)
      const account = new AptosAccount(privateKeyBytes)

      const txHash = await ticketService.resellTicket(
        account,
        selectedTicket.id,
        resalePrice,
        buyerAddress
      )
      
      console.log('Ticket resold successfully:', txHash)
      
      // Close modal and reset form
      setShowResaleModal(false)
      setSelectedTicket(null)
      setResalePrice(0)
      setBuyerAddress('')
      
      // Reload tickets to see updated data
      await loadTickets()
      
      alert('Ticket resold successfully! (Demo mode - transaction simulated)')
    } catch (err) {
      console.error('Failed to resell ticket:', err)
      alert('Failed to resell ticket. Please try again.')
    } finally {
      setResaleLoading(false)
    }
  }

  // Generate QR code for ticket
  const generateQRCode = (ticket: Ticket) => {
    const qrData = {
      ticketId: ticket.id,
      movie: ticket.movie,
      seat: ticket.seat_id,
      theater: ticket.theater,
      location: ticket.location,
      showtime: ticket.showtime,
      price: ticket.price,
      owner: ticket.owner,
      resaleCount: ticket.resale_count,
      isUsed: ticket.is_used,
    }
    
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(JSON.stringify(qrData))}`
  }

  // Use ticket (QR scan simulation)
  const useTicket = async (ticketId: number) => {
    try {
      // Create AptosAccount from private key (for demo purposes)
      const privateKeyBytes = new Uint8Array(32)
      crypto.getRandomValues(privateKeyBytes)
      const account = new AptosAccount(privateKeyBytes)

      const txHash = await ticketService.useTicket(account, ticketId)
      
      console.log('Ticket used successfully:', txHash)
      
      // Reload tickets to see updated status
      await loadTickets()
      
      alert('Ticket marked as used! (Demo mode - transaction simulated)')
    } catch (err) {
      console.error('Failed to use ticket:', err)
      alert('Failed to use ticket. Please try again.')
    }
  }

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
                Please connect your Petra wallet to view your tickets.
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
        <h1 className="text-3xl font-bold mb-2">My Tickets</h1>
        <p className="text-gray-600">
          Manage your movie tickets. Connected as: {address?.slice(0, 6)}...{address?.slice(-4)}
        </p>
      </div>

      {loading && (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your tickets...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadTickets}>Retry</Button>
        </div>
      )}

      {!loading && !error && tickets.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <QrCode className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No tickets found.</p>
            <p className="text-sm text-gray-500">Purchase tickets from the marketplace to see them here.</p>
          </CardContent>
        </Card>
      )}

      {!loading && !error && tickets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tickets.map((ticket) => (
            <Card key={ticket.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{ticket.movie}</CardTitle>
                  <Badge variant={ticket.is_used ? 'secondary' : 'default'}>
                    {ticket.is_used ? 'Used' : 'Active'}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* QR Code */}
                <div className="text-center">
                  <img 
                    src={generateQRCode(ticket)} 
                    alt="Ticket QR Code"
                    className="mx-auto border rounded-lg"
                  />
                </div>

                {/* Ticket Details */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span>{ticket.theater}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>{format(new Date(ticket.showtime), 'MMM dd, yyyy HH:mm')}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span>Seat: {ticket.seat_id}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-4 w-4 text-gray-500" />
                    <span>Price: {ticket.price} APT</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <RefreshCw className="h-4 w-4 text-gray-500" />
                    <span>Resales: {ticket.resale_count}/{ticket.max_resales}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  {!ticket.is_used && ticket.resale_count < ticket.max_resales && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedTicket(ticket)
                        setShowResaleModal(true)
                      }}
                      className="flex-1"
                    >
                      <RefreshCw className="h-4 w-4 mr-1" />
                      Resell
                    </Button>
                  )}
                  
                  {!ticket.is_used && (
                    <Button
                      size="sm"
                      onClick={() => useTicket(ticket.id)}
                      className="flex-1"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Use Ticket
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Resale Modal */}
      {showResaleModal && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Resell Ticket</h2>
            
            <form onSubmit={handleResale} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ticket</label>
                <p className="text-sm text-gray-600">
                  {selectedTicket.movie} - Seat {selectedTicket.seat_id}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Price (APT)</label>
                <Input
                  type="number"
                  value={resalePrice}
                  onChange={(e) => setResalePrice(Number(e.target.value))}
                  placeholder="Enter new price"
                  required
                  className="text-gray-900"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Buyer Address</label>
                <Input
                  type="text"
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  placeholder="Enter buyer's wallet address"
                  required
                  className="text-gray-900"
                />
              </div>
              
              {error && (
                <div className="text-red-600 text-sm">{error}</div>
              )}
              
              <div className="flex space-x-2">
                <Button type="submit" disabled={resaleLoading} className="flex-1">
                  {resaleLoading ? 'Processing...' : 'Resell Ticket'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => {
                    setShowResaleModal(false)
                    setSelectedTicket(null)
                    setResalePrice(0)
                    setBuyerAddress('')
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

