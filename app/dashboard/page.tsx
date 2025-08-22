'use client'

import React, { useState, useEffect } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { ticketService, TicketEvent, Ticket, Movie } from '@/lib/blockchain'
import { AnalyticsCard } from '@/components/AnalyticsCard'
import { EventsTable } from '@/components/EventsTable'
import { AnalyticsChart } from '@/components/AnalyticsChart'
import { TicketHistoryModal } from '@/components/TicketHistoryModal'
import { 
  Ticket as TicketIcon, 
  TrendingUp, 
  Crown, 
  RefreshCw,
  Eye,
  Filter,
  Wallet,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  const { connected, address, connect } = useWallet()
  const [selectedEventType, setSelectedEventType] = useState<'all' | 'minted' | 'resold' | 'used'>('all')
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null)
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false)
  
  // Real data from blockchain
  const [events, setEvents] = useState<TicketEvent[]>([])
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [movies, setMovies] = useState<Movie[]>([])
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load data from blockchain
  const loadData = async () => {
    if (!connected || !address) return
    
    try {
      setLoading(true)
      setError(null)
      
      // Load all data in parallel
      const [eventsData, ticketsData, moviesData, analyticsData] = await Promise.all([
        ticketService.getTicketEvents(address),
        ticketService.getTickets(address),
        ticketService.getMovies(address),
        ticketService.getAnalytics(address)
      ])
      
      setEvents(eventsData)
      setTickets(ticketsData)
      setMovies(moviesData)
      setAnalytics(analyticsData)
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
      setError('Failed to load data from blockchain')
    } finally {
      setLoading(false)
    }
  }

  // Load data when wallet connects
  useEffect(() => {
    if (connected && address) {
      loadData()
    }
  }, [connected, address])

  const filteredEvents = selectedEventType === 'all' 
    ? events 
    : events.filter((event: TicketEvent) => event.event_type === selectedEventType)

  const handleSeatClick = (seatId: string) => {
    setSelectedSeatId(seatId)
    setIsHistoryModalOpen(true)
  }

  const getTicketHistory = (seatId: string): TicketEvent[] => {
    return events.filter((event: TicketEvent) => event.seat_id === seatId)
  }

  const uniqueSeats = Array.from(new Set(events.map((event: TicketEvent) => event.seat_id)))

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
                Please connect your Petra wallet to view your dashboard.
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

  if (loading) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard data from blockchain...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadData}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 pt-24 pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Creator Dashboard</h1>
        <p className="text-gray-600">
          Track your ticket sales, resales, and royalties. Connected as: {address?.slice(0, 6)}...{address?.slice(-4)}
        </p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <AnalyticsCard
          title="Total Tickets Sold"
          value={analytics?.total_tickets_sold || 0}
          description="Primary sales"
          icon={TicketIcon}
        />
        <AnalyticsCard
          title="Primary Revenue"
          value={`${analytics?.total_primary_revenue || 0} APT`}
          description="From initial sales"
          icon={TrendingUp}
        />
        <AnalyticsCard
          title="Royalties Earned"
          value={`${analytics?.total_royalties_earned || 0} APT`}
          description="From resales"
          icon={Crown}
        />
        <AnalyticsCard
          title="Total Resales"
          value={analytics?.total_resales || 0}
          description="Secondary market"
          icon={RefreshCw}
        />
      </div>

      {/* Analytics Chart */}
      {analytics?.tickets_sold_over_time && analytics.tickets_sold_over_time.length > 0 && (
        <div className="mb-8">
          <AnalyticsChart 
            data={analytics.tickets_sold_over_time}
            title="Tickets Sold & Revenue Over Time"
          />
        </div>
      )}

      {/* Event Filter */}
      <div className="mb-6">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filter Events:</span>
          <div className="flex space-x-2">
            {(['all', 'minted', 'resold', 'used'] as const).map((type) => (
              <Button
                key={type}
                variant={selectedEventType === type ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedEventType(type)}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Events Table */}
      <div className="mb-8">
        <EventsTable 
          events={filteredEvents}
          onSeatClick={handleSeatClick}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Eye className="h-5 w-5" />
              <span>Quick Ticket History</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {uniqueSeats.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No tickets found</p>
            ) : (
              <div className="space-y-3">
                {uniqueSeats.slice(0, 5).map((seatId) => {
                  const seatEvents = getTicketHistory(seatId)
                  const lastEvent = seatEvents[seatEvents.length - 1]
                  const resaleCount = seatEvents.filter((e: TicketEvent) => e.event_type === 'resold').length
                  
                  return (
                    <div 
                      key={seatId}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleSeatClick(seatId)}
                    >
                      <div>
                        <p className="font-medium text-sm">{seatId}</p>
                        <p className="text-xs text-gray-500">
                          {lastEvent?.movie || 'Unknown Movie'} • {lastEvent?.theater || 'Unknown Theater'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {lastEvent?.event_type === 'used' ? 'Used' : 
                           lastEvent?.event_type === 'resold' ? `Resold ${resaleCount}x` : 'Active'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {lastEvent?.price && lastEvent.price > 0 ? `${lastEvent.price} APT` : 'No price'}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Summary Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Events</span>
                <span className="font-medium">{events.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Minted Tickets</span>
                <span className="font-medium">{events.filter((e: TicketEvent) => e.event_type === 'minted').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Resold Tickets</span>
                <span className="font-medium">{events.filter((e: TicketEvent) => e.event_type === 'resold').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Used Tickets</span>
                <span className="font-medium">{events.filter((e: TicketEvent) => e.event_type === 'used').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Revenue</span>
                <span className="font-medium">
                  {events.reduce((sum, e) => sum + e.price, 0)} APT
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Royalties</span>
                <span className="font-medium text-green-600">
                  {events.reduce((sum, e) => sum + (e.royalty_to_creator || 0), 0)} APT
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ticket History Modal */}
      {selectedSeatId && (
        <TicketHistoryModal
          seatId={selectedSeatId}
          events={getTicketHistory(selectedSeatId)}
          isOpen={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
        />
      )}
    </div>
  )
}



