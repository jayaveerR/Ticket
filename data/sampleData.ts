export interface Theater {
  id: string
  theatre: string
  mall: string
  city: string
  screens: number
  capacity: number
  running: string[]
}

export interface TicketEvent {
  id: string
  event_type: 'minted' | 'resold' | 'used'
  show_id: string
  seat_id: string
  seller?: string
  buyer: string
  price: number
  royalty_to_creator?: number
  resale_count?: number
  timestamp: string
  movie: string
  theater: string
  showtime: string
}

export interface AnalyticsData {
  total_tickets_sold: number
  total_primary_revenue: number
  total_royalties_earned: number
  total_resales: number
  tickets_sold_over_time: Array<{
    date: string
    tickets_sold: number
    revenue: number
  }>
}

export const sampleTheaters: Theater[] = [
  {
    id: '1',
    theatre: 'PVR Cinemas',
    mall: 'Forum Vijaya Mall',
    city: 'Vijayawada',
    screens: 4,
    capacity: 800,
    running: ['Jawan', 'Pathaan', 'Animal', '12th Fail']
  },
  {
    id: '2',
    theatre: 'INOX',
    mall: 'Lulu Mall',
    city: 'Vijayawada',
    screens: 6,
    capacity: 1200,
    running: ['Jawan', 'Pathaan', 'Animal', '12th Fail', 'Dunki', 'Salaar']
  },
  {
    id: '3',
    theatre: 'Cinepolis',
    mall: 'Trendset Mall',
    city: 'Vijayawada',
    screens: 3,
    capacity: 600,
    running: ['Jawan', 'Pathaan', 'Animal']
  },
  {
    id: '4',
    theatre: 'PVR Cinemas',
    mall: 'Central Mall',
    city: 'Guntur',
    screens: 5,
    capacity: 1000,
    running: ['Jawan', 'Pathaan', 'Animal', '12th Fail', 'Dunki']
  },
  {
    id: '5',
    theatre: 'INOX',
    mall: 'Mega Mall',
    city: 'Guntur',
    screens: 4,
    capacity: 800,
    running: ['Jawan', 'Pathaan', 'Animal', '12th Fail']
  },
  {
    id: '6',
    theatre: 'Cinepolis',
    mall: 'City Center',
    city: 'Guntur',
    screens: 3,
    capacity: 600,
    running: ['Jawan', 'Pathaan', 'Animal']
  }
]

export const cities = ['Vijayawada', 'Guntur', 'Hyderabad', 'Bangalore', 'Mumbai', 'Delhi']

export const sampleShows = [
  {
    id: '1',
    movie: 'Jawan',
    theater: 'PVR Cinemas - Forum Vijaya Mall',
    showtime: '2024-01-15T19:00:00Z',
    price: 250,
    seats: 120,
    available: 45
  },
  {
    id: '2',
    movie: 'Pathaan',
    theater: 'INOX - Lulu Mall',
    showtime: '2024-01-15T20:30:00Z',
    price: 300,
    seats: 150,
    available: 23
  },
  {
    id: '3',
    movie: 'Animal',
    theater: 'Cinepolis - Trendset Mall',
    showtime: '2024-01-15T21:00:00Z',
    price: 280,
    seats: 100,
    available: 67
  }
]

// Sample ticket events for dashboard
export const sampleTicketEvents: TicketEvent[] = [
  {
    id: '1',
    event_type: 'minted',
    show_id: '101',
    seat_id: 'S1-R5-C7',
    buyer: '0x1234567890abcdef1234567890abcdef12345678',
    price: 50,
    timestamp: '2024-01-15T18:30:00Z',
    movie: 'Jawan',
    theater: 'PVR Cinemas - Forum Vijaya Mall',
    showtime: '2024-01-15T19:00:00Z'
  },
  {
    id: '2',
    event_type: 'resold',
    show_id: '101',
    seat_id: 'S1-R5-C7',
    seller: '0x1234567890abcdef1234567890abcdef12345678',
    buyer: '0x4567890abcdef1234567890abcdef1234567890ab',
    price: 70,
    royalty_to_creator: 1.4,
    resale_count: 1,
    timestamp: '2024-01-15T20:00:00Z',
    movie: 'Jawan',
    theater: 'PVR Cinemas - Forum Vijaya Mall',
    showtime: '2024-01-15T19:00:00Z'
  },
  {
    id: '3',
    event_type: 'resold',
    show_id: '101',
    seat_id: 'S1-R5-C7',
    seller: '0x4567890abcdef1234567890abcdef1234567890ab',
    buyer: '0x7890abcdef1234567890abcdef1234567890abcd',
    price: 100,
    royalty_to_creator: 2.0,
    resale_count: 2,
    timestamp: '2024-01-16T09:15:00Z',
    movie: 'Jawan',
    theater: 'PVR Cinemas - Forum Vijaya Mall',
    showtime: '2024-01-15T19:00:00Z'
  },
  {
    id: '4',
    event_type: 'used',
    show_id: '101',
    seat_id: 'S1-R5-C7',
    buyer: '0x7890abcdef1234567890abcdef1234567890abcd',
    price: 0,
    timestamp: '2024-01-16T18:40:00Z',
    movie: 'Jawan',
    theater: 'PVR Cinemas - Forum Vijaya Mall',
    showtime: '2024-01-15T19:00:00Z'
  },
  {
    id: '5',
    event_type: 'minted',
    show_id: '102',
    seat_id: 'S2-R3-C12',
    buyer: '0xabcdef1234567890abcdef1234567890abcdef12',
    price: 75,
    timestamp: '2024-01-15T19:15:00Z',
    movie: 'Pathaan',
    theater: 'INOX - Lulu Mall',
    showtime: '2024-01-15T20:30:00Z'
  },
  {
    id: '6',
    event_type: 'resold',
    show_id: '102',
    seat_id: 'S2-R3-C12',
    seller: '0xabcdef1234567890abcdef1234567890abcdef12',
    buyer: '0xfedcba0987654321fedcba0987654321fedcba09',
    price: 95,
    royalty_to_creator: 1.9,
    resale_count: 1,
    timestamp: '2024-01-16T10:30:00Z',
    movie: 'Pathaan',
    theater: 'INOX - Lulu Mall',
    showtime: '2024-01-15T20:30:00Z'
  },
  {
    id: '7',
    event_type: 'minted',
    show_id: '103',
    seat_id: 'S3-R8-C5',
    buyer: '0x9876543210fedcba9876543210fedcba98765432',
    price: 60,
    timestamp: '2024-01-15T20:00:00Z',
    movie: 'Animal',
    theater: 'Cinepolis - Trendset Mall',
    showtime: '2024-01-15T21:00:00Z'
  },
  {
    id: '8',
    event_type: 'used',
    show_id: '103',
    seat_id: 'S3-R8-C5',
    buyer: '0x9876543210fedcba9876543210fedcba98765432',
    price: 0,
    timestamp: '2024-01-16T20:30:00Z',
    movie: 'Animal',
    theater: 'Cinepolis - Trendset Mall',
    showtime: '2024-01-15T21:00:00Z'
  }
]

export const sampleAnalytics: AnalyticsData = {
  total_tickets_sold: 120,
  total_primary_revenue: 6000,
  total_royalties_earned: 45,
  total_resales: 18,
  tickets_sold_over_time: [
    { date: '2024-01-20', tickets_sold: 30, revenue: 1500 },
    { date: '2024-01-21', tickets_sold: 65, revenue: 3250 },
    { date: '2024-01-22', tickets_sold: 25, revenue: 1250 }
  ]
}

// Helper function to get ticket history for a specific seat
export const getTicketHistory = (seatId: string): TicketEvent[] => {
  return sampleTicketEvents.filter(event => event.seat_id === seatId)
}

// Helper function to get events by type
export const getEventsByType = (eventType: 'minted' | 'resold' | 'used'): TicketEvent[] => {
  return sampleTicketEvents.filter(event => event.event_type === eventType)
}

// Helper function to calculate total royalties
export const calculateTotalRoyalties = (): number => {
  return sampleTicketEvents
    .filter(event => event.event_type === 'resold')
    .reduce((total, event) => total + (event.royalty_to_creator || 0), 0)
}
