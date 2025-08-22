import React from 'react'
import { TicketEvent } from '@/lib/blockchain'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { X, Clock, User, DollarSign } from 'lucide-react'

interface TicketHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  seatId: string
  events: TicketEvent[]
}

export function TicketHistoryModal({ isOpen, onClose, seatId, events }: TicketHistoryModalProps) {
  if (!isOpen) return null

  const getEventColor = (eventType: string) => {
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

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'minted':
        return '🎫'
      case 'resold':
        return '🔄'
      case 'used':
        return '✅'
      default:
        return '📝'
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Ticket History - {seatId}</CardTitle>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {events.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No history found for this seat.
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event, index) => (
                <div key={index} className="flex items-start space-x-4 p-4 border rounded-lg">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="text-lg">{getEventIcon(event.event_type)}</span>
                    </div>
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center space-x-2">
                      <Badge className={getEventColor(event.event_type)}>
                        {event.event_type.toUpperCase()}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {format(new Date(event.timestamp), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">
                          {event.event_type === 'minted' ? 'Minted by' : 
                           event.event_type === 'resold' ? 'Sold by' : 'Used by'}: {formatAddress(event.buyer)}
                        </span>
                      </div>
                      
                      {event.seller && (
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">From: {formatAddress(event.seller)}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2">
                        <DollarSign className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">Price: {event.price} APT</span>
                      </div>
                      
                      {event.royalty_to_creator && (
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-green-500" />
                          <span className="text-sm text-green-600">
                            Creator Royalty: {event.royalty_to_creator.toFixed(2)} APT
                          </span>
                        </div>
                      )}
                      
                      {event.royalty_to_original_owner && (
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-blue-500" />
                          <span className="text-sm text-blue-600">
                            Original Owner Royalty: {event.royalty_to_original_owner.toFixed(2)} APT
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
