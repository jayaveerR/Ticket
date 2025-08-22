import React from 'react'
import { TicketEvent } from '@/lib/blockchain'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'

interface EventsTableProps {
  events: TicketEvent[]
  onSeatClick?: (seatId: string) => void
}

export function EventsTable({ events, onSeatClick }: EventsTableProps) {
  const getEventTypeColor = (eventType: string) => {
    switch (eventType) {
      case 'minted':
        return 'bg-green-100 text-green-800'
      case 'resold':
        return 'bg-blue-100 text-blue-800'
      case 'used':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Event Log</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Time</th>
                <th className="text-left py-2">Event</th>
                <th className="text-left py-2">Show ID</th>
                <th className="text-left py-2">Seat ID</th>
                <th className="text-left py-2">Seller</th>
                <th className="text-left py-2">Buyer</th>
                <th className="text-left py-2">Price (APT)</th>
                <th className="text-left py-2">Creator Royalty (APT)</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="py-2">
                    {format(new Date(event.timestamp), 'MMM dd, HH:mm')}
                  </td>
                  <td className="py-2">
                    <Badge className={getEventTypeColor(event.event_type)}>
                      {event.event_type.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-2">{event.show_id}</td>
                  <td className="py-2">
                    <button
                      onClick={() => onSeatClick?.(event.seat_id)}
                      className="text-blue-600 hover:underline cursor-pointer"
                    >
                      {event.seat_id}
                    </button>
                  </td>
                  <td className="py-2">
                    {event.seller ? formatAddress(event.seller) : '-'}
                  </td>
                  <td className="py-2">{formatAddress(event.buyer)}</td>
                  <td className="py-2">{event.price}</td>
                  <td className="py-2">
                    {event.royalty_to_creator ? event.royalty_to_creator.toFixed(2) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {events.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No events found. Create some movies and purchase tickets to see events here.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
