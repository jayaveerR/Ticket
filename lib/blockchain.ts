import { AptosClient, AptosAccount, TxnBuilderTypes, BCS } from "aptos"

// Initialize Aptos client - using testnet for development
const client = new AptosClient("https://fullnode.testnet.aptoslabs.com/v1")

// Contract address and module name
const MODULE_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x1" // Will be updated when contract is deployed
const MODULE_NAME = "royaltix::tickets"

// Demo mode flag - set to true when contract is not deployed
const DEMO_MODE = true

export interface TicketEvent {
  id: string
  event_type: 'minted' | 'resold' | 'used'
  show_id: string
  seat_id: string
  seller?: string
  buyer: string
  price: number
  royalty_to_creator?: number
  royalty_to_original_owner?: number
  resale_count?: number
  timestamp: string
  movie: string
  theater: string
  showtime: string
  qr_code?: string
}

export interface Ticket {
  id: number
  show_id: number
  seat_id: string
  movie: string
  theater: string
  showtime: string
  location: string
  price: number
  resale_count: number
  owner: string
  is_used: boolean
  max_resales: number
  qr_code: string
}

export interface Movie {
  id: number
  title: string
  description: string
  price: number
  total_seats: number
  available_seats: number
  creator: string
  is_active: boolean
}

export interface MovieCreatedEvent {
  movie_id: number
  title: string
  description: string
  price: number
  total_seats: number
  creator: string
  timestamp: string
}

// Demo data for testing when contract is not deployed
let demoMovies: Movie[] = [
  {
    id: 1,
    title: "Avengers: Endgame",
    description: "The epic conclusion to the Infinity Saga",
    price: 50,
    total_seats: 100,
    available_seats: 85,
    creator: "0x1",
    is_active: true
  },
  {
    id: 2,
    title: "Spider-Man: No Way Home",
    description: "Spider-Man's identity is revealed",
    price: 45,
    total_seats: 80,
    available_seats: 60,
    creator: "0x1",
    is_active: true
  }
]

let demoEvents: TicketEvent[] = [
  {
    id: "1",
    event_type: "minted",
    show_id: "1",
    seat_id: "S1-R5-C7",
    buyer: "0x1234567890abcdef",
    price: 50,
    timestamp: new Date().toISOString(),
    movie: "Avengers: Endgame",
    theater: "Royaltix Theater",
    showtime: "2024-01-15T19:00:00Z",
    qr_code: "demo-qr-code-1"
  }
]

let demoTickets: Ticket[] = [
  {
    id: 1,
    show_id: 1,
    seat_id: "S1-R5-C7",
    movie: "Avengers: Endgame",
    theater: "Royaltix Theater",
    showtime: "2024-01-15T19:00:00Z",
    location: "Main Hall",
    price: 50,
    resale_count: 0,
    owner: "0x1234567890abcdef",
    is_used: false,
    max_resales: 2,
    qr_code: "demo-qr-code-1"
  }
]

let nextMovieId = 3 // Start from 3 since we have 2 demo movies
let nextTicketId = 2 // Start from 2 since we have 1 demo ticket

export class TicketService {
  private client: AptosClient
  private moduleAddress: string
  private moduleName: string
  private demoMode: boolean

  constructor(
    client: AptosClient = new AptosClient("https://fullnode.testnet.aptoslabs.com/v1"),
    moduleAddress: string = MODULE_ADDRESS,
    moduleName: string = MODULE_NAME,
    demoMode: boolean = DEMO_MODE
  ) {
    this.client = client
    this.moduleAddress = moduleAddress
    this.moduleName = moduleName
    this.demoMode = demoMode
  }

  // Fetch all ticket events from the blockchain
  async getTicketEvents(creatorAddress: string): Promise<TicketEvent[]> {
    if (this.demoMode) {
      // Return demo data for testing
      return demoEvents
    }

    try {
      // Get minted events
      const mintedEvents = await this.client.getEventsByEventHandle(
        creatorAddress,
        `${this.moduleName}::EventStore`,
        "ticket_minted_events"
      )

      // Get resold events
      const resoldEvents = await this.client.getEventsByEventHandle(
        creatorAddress,
        `${this.moduleName}::EventStore`,
        "ticket_resold_events"
      )

      // Get used events
      const usedEvents = await this.client.getEventsByEventHandle(
        creatorAddress,
        `${this.moduleName}::EventStore`,
        "ticket_used_events"
      )

      // Parse and combine all events
      const allEvents: TicketEvent[] = []

      // Parse minted events
      mintedEvents.forEach((event: any) => {
        allEvents.push({
          id: event.sequence_number.toString(),
          event_type: 'minted',
          show_id: event.data.show_id.toString(),
          seat_id: event.data.seat_id,
          buyer: event.data.buyer,
          price: parseInt(event.data.price),
          timestamp: new Date(parseInt(event.data.timestamp) * 1000).toISOString(),
          movie: event.data.movie || 'Unknown Movie',
          theater: event.data.theater || 'Royaltix Theater',
          showtime: event.data.showtime || new Date().toISOString(),
          qr_code: event.data.qr_code
        })
      })

      // Parse resold events
      resoldEvents.forEach((event: any) => {
        allEvents.push({
          id: event.sequence_number.toString(),
          event_type: 'resold',
          show_id: event.data.show_id.toString(),
          seat_id: event.data.seat_id,
          seller: event.data.seller,
          buyer: event.data.buyer,
          price: parseInt(event.data.price),
          royalty_to_creator: parseInt(event.data.royalty_to_creator),
          royalty_to_original_owner: parseInt(event.data.royalty_to_original_owner),
          resale_count: parseInt(event.data.resale_count),
          timestamp: new Date(parseInt(event.data.timestamp) * 1000).toISOString(),
          movie: event.data.movie || 'Unknown Movie',
          theater: event.data.theater || 'Royaltix Theater',
          showtime: event.data.showtime || new Date().toISOString()
        })
      })

      // Parse used events
      usedEvents.forEach((event: any) => {
        allEvents.push({
          id: event.sequence_number.toString(),
          event_type: 'used',
          show_id: event.data.show_id.toString(),
          seat_id: event.data.seat_id,
          buyer: event.data.owner,
          price: 0,
          timestamp: new Date(parseInt(event.data.timestamp) * 1000).toISOString(),
          movie: event.data.movie || 'Unknown Movie',
          theater: event.data.theater || 'Royaltix Theater',
          showtime: event.data.showtime || new Date().toISOString()
        })
      })

      // Sort by timestamp
      return allEvents.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    } catch (error) {
      console.error('Error fetching ticket events:', error)
      return []
    }
  }

  // Fetch all movies
  async getMovies(creatorAddress: string): Promise<Movie[]> {
    if (this.demoMode) {
      // Return demo data for testing
      return demoMovies
    }

    try {
      const resource = await this.client.getAccountResource(
        creatorAddress,
        `${this.moduleName}::TicketsStore`
      )

      if (!resource) {
        return []
      }

      const movies = (resource.data as any).movies || []
      return movies.map((movie: any) => ({
        id: parseInt(movie.id),
        title: movie.title,
        description: movie.description,
        price: parseInt(movie.price),
        total_seats: parseInt(movie.total_seats),
        available_seats: parseInt(movie.available_seats),
        creator: movie.creator,
        is_active: movie.is_active,
      }))
    } catch (error) {
      console.error('Error fetching movies:', error)
      return []
    }
  }

  // Fetch all tickets for a creator
  async getTickets(creatorAddress: string): Promise<Ticket[]> {
    if (this.demoMode) {
      // Return demo tickets for testing
      return demoTickets
    }

    try {
      const resource = await this.client.getAccountResource(
        creatorAddress,
        `${this.moduleName}::TicketsStore`
      )

      if (!resource) {
        return []
      }

      const tickets = (resource.data as any).tickets || []
      return tickets.map((ticket: any) => ({
        id: parseInt(ticket.id),
        show_id: parseInt(ticket.show_id),
        seat_id: ticket.seat_id,
        movie: ticket.movie,
        theater: ticket.theater,
        showtime: ticket.showtime,
        location: ticket.location,
        price: parseInt(ticket.price),
        resale_count: parseInt(ticket.resale_count),
        owner: ticket.owner,
        is_used: ticket.is_used,
        max_resales: parseInt(ticket.max_resales),
        qr_code: ticket.qr_code
      }))
    } catch (error) {
      console.error('Error fetching tickets:', error)
      return []
    }
  }

  // Get tickets by owner (for user's tickets page)
  async getTicketsByOwner(creatorAddress: string, ownerAddress: string): Promise<Ticket[]> {
    if (this.demoMode) {
      // Return demo tickets for the owner
      return demoTickets.filter(ticket => ticket.owner === ownerAddress)
    }

    try {
      const resource = await this.client.getAccountResource(
        creatorAddress,
        `${this.moduleName}::TicketsStore`
      )

      if (!resource) {
        return []
      }

      const tickets = (resource.data as any).tickets || []
      return tickets
        .filter((ticket: any) => ticket.owner === ownerAddress)
        .map((ticket: any) => ({
          id: parseInt(ticket.id),
          show_id: parseInt(ticket.show_id),
          seat_id: ticket.seat_id,
          movie: ticket.movie,
          theater: ticket.theater,
          showtime: ticket.showtime,
          location: ticket.location,
          price: parseInt(ticket.price),
          resale_count: parseInt(ticket.resale_count),
          owner: ticket.owner,
          is_used: ticket.is_used,
          max_resales: parseInt(ticket.max_resales),
          qr_code: ticket.qr_code
        }))
    } catch (error) {
      console.error('Error fetching tickets by owner:', error)
      return []
    }
  }

  // Get analytics data
  async getAnalytics(creatorAddress: string): Promise<any> {
    if (this.demoMode) {
      // Use actual demo events data for analytics
      const mintedEvents = demoEvents.filter(e => e.event_type === 'minted')
      const resoldEvents = demoEvents.filter(e => e.event_type === 'resold')
      const usedEvents = demoEvents.filter(e => e.event_type === 'used')
      
      const totalPrimaryRevenue = mintedEvents.reduce((sum, e) => sum + e.price, 0)
      const totalRoyalties = resoldEvents.reduce((sum, e) => sum + (e.royalty_to_creator || 0), 0)
      
      // Generate time series data from actual events
      const ticketsSoldOverTime = this.generateTimeSeriesData(demoEvents)
      
      return {
        total_tickets_sold: mintedEvents.length,
        total_primary_revenue: totalPrimaryRevenue,
        total_royalties_earned: totalRoyalties,
        total_resales: resoldEvents.length,
        total_movies: demoMovies.length,
        tickets_sold_over_time: ticketsSoldOverTime
      }
    }

    try {
      const events = await this.getTicketEvents(creatorAddress)
      const movies = await this.getMovies(creatorAddress)
      const tickets = await this.getTickets(creatorAddress)

      const mintedEvents = events.filter(e => e.event_type === 'minted')
      const resoldEvents = events.filter(e => e.event_type === 'resold')
      const usedEvents = events.filter(e => e.event_type === 'used')

      const totalPrimaryRevenue = mintedEvents.reduce((sum, e) => sum + e.price, 0)
      const totalRoyalties = resoldEvents.reduce((sum, e) => sum + (e.royalty_to_creator || 0), 0)

      // Generate time series data
      const ticketsSoldOverTime = this.generateTimeSeriesData(events)

      return {
        total_tickets_sold: mintedEvents.length,
        total_primary_revenue: totalPrimaryRevenue,
        total_royalties_earned: totalRoyalties,
        total_resales: resoldEvents.length,
        total_movies: movies.length,
        tickets_sold_over_time: ticketsSoldOverTime
      }
    } catch (error) {
      console.error('Error fetching analytics:', error)
      return {
        total_tickets_sold: 0,
        total_primary_revenue: 0,
        total_royalties_earned: 0,
        total_resales: 0,
        total_movies: 0,
        tickets_sold_over_time: []
      }
    }
  }

  // Create a new movie
  async createMovie(
    account: AptosAccount,
    title: string,
    description: string,
    price: number,
    totalSeats: number
  ): Promise<string> {
    if (this.demoMode) {
      // In demo mode, add the movie to demo data
      const newMovie: Movie = {
        id: nextMovieId++,
        title,
        description,
        price,
        total_seats: totalSeats,
        available_seats: totalSeats,
        creator: account.address().toString(),
        is_active: true
      }
      
      demoMovies.push(newMovie)
      
      // Add a demo event for movie creation
      const movieEvent: TicketEvent = {
        id: `movie-${newMovie.id}`,
        event_type: "minted",
        show_id: newMovie.id.toString(),
        seat_id: "N/A",
        buyer: account.address().toString(),
        price: 0,
        timestamp: new Date().toISOString(),
        movie: title,
        theater: "Royaltix Theater",
        showtime: "2024-01-15T19:00:00Z",
        qr_code: `demo-movie-${newMovie.id}`
      }
      
      demoEvents.push(movieEvent)
      
      console.log('Demo mode: Movie created and added to demo data:', newMovie)
      return 'demo-transaction-hash'
    }

    try {
      const payload = {
        function: `${this.moduleAddress}::${this.moduleName}::create_movie`,
        type_arguments: [],
        arguments: [title, description, price, totalSeats]
      }

      const transaction = await this.client.generateTransaction(account.address(), payload)
      const signedTxn = await this.client.signTransaction(account, transaction)
      const result = await this.client.submitTransaction(signedTxn)
      await this.client.waitForTransaction(result.hash)

      return result.hash
    } catch (error) {
      console.error('Error creating movie:', error)
      throw error
    }
  }

  // Mint a ticket
  async mintTicket(
    account: AptosAccount,
    movieId: number,
    seatId: string,
    buyerAddress: string
  ): Promise<string> {
    if (this.demoMode) {
      // In demo mode, create a new ticket and track it
      const movie = demoMovies.find(m => m.id === movieId)
      if (!movie) {
        throw new Error('Movie not found')
      }
      
      if (movie.available_seats <= 0) {
        throw new Error('No available seats')
      }
      
      // Create new ticket
      const newTicket: Ticket = {
        id: nextTicketId++,
        show_id: movieId,
        seat_id: seatId,
        movie: movie.title,
        theater: "Royaltix Theater",
        showtime: "2024-01-15T19:00:00Z",
        location: "Main Hall",
        price: movie.price,
        resale_count: 0,
        owner: buyerAddress,
        is_used: false,
        max_resales: 2,
        qr_code: `demo-ticket-${nextTicketId}`
      }
      
      // Add ticket to demo data
      demoTickets.push(newTicket)
      
      // Update movie available seats
      movie.available_seats -= 1
      
      // Add minted event
      const mintEvent: TicketEvent = {
        id: `mint-${newTicket.id}`,
        event_type: "minted",
        show_id: movieId.toString(),
        seat_id: seatId,
        buyer: buyerAddress,
        price: movie.price,
        timestamp: new Date().toISOString(),
        movie: movie.title,
        theater: "Royaltix Theater",
        showtime: "2024-01-15T19:00:00Z",
        qr_code: newTicket.qr_code
      }
      
      demoEvents.push(mintEvent)
      
      console.log('Demo mode: Ticket minted and added to demo data:', newTicket)
      return 'demo-transaction-hash'
    }

    try {
      const payload = {
        function: `${this.moduleAddress}::${this.moduleName}::mint_ticket`,
        type_arguments: [],
        arguments: [movieId, seatId, buyerAddress]
      }

      const transaction = await this.client.generateTransaction(account.address(), payload)
      const signedTxn = await this.client.signTransaction(account, transaction)
      const result = await this.client.submitTransaction(signedTxn)
      await this.client.waitForTransaction(result.hash)

      return result.hash
    } catch (error) {
      console.error('Error minting ticket:', error)
      throw error
    }
  }

  // Resell a ticket
  async resellTicket(
    account: AptosAccount,
    ticketId: number,
    newPrice: number,
    buyerAddress: string
  ): Promise<string> {
    if (this.demoMode) {
      // In demo mode, update ticket ownership and track resale
      const ticket = demoTickets.find(t => t.id === ticketId)
      if (!ticket) {
        throw new Error('Ticket not found')
      }
      
      if (ticket.is_used) {
        throw new Error('Cannot resell used ticket')
      }
      
      if (ticket.resale_count >= ticket.max_resales) {
        throw new Error('Maximum resales reached')
      }
      
      // Update ticket
      const oldOwner = ticket.owner
      ticket.owner = buyerAddress
      ticket.price = newPrice
      ticket.resale_count += 1
      
      // Add resale event
      const resaleEvent: TicketEvent = {
        id: `resale-${ticket.id}-${ticket.resale_count}`,
        event_type: "resold",
        show_id: ticket.show_id.toString(),
        seat_id: ticket.seat_id,
        seller: oldOwner,
        buyer: buyerAddress,
        price: newPrice,
        royalty_to_creator: Math.floor(newPrice * 0.02), // 2% creator royalty
        royalty_to_original_owner: Math.floor(newPrice * 0.02), // 2% original owner royalty
        resale_count: ticket.resale_count,
        timestamp: new Date().toISOString(),
        movie: ticket.movie,
        theater: ticket.theater,
        showtime: ticket.showtime
      }
      
      demoEvents.push(resaleEvent)
      
      console.log('Demo mode: Ticket resold and updated:', ticket)
      return 'demo-transaction-hash'
    }

    try {
      const payload = {
        function: `${this.moduleAddress}::${this.moduleName}::resell_ticket`,
        type_arguments: [],
        arguments: [ticketId, newPrice, buyerAddress]
      }

      const transaction = await this.client.generateTransaction(account.address(), payload)
      const signedTxn = await this.client.signTransaction(account, transaction)
      const result = await this.client.submitTransaction(signedTxn)
      await this.client.waitForTransaction(result.hash)

      return result.hash
    } catch (error) {
      console.error('Error reselling ticket:', error)
      throw error
    }
  }

  // Use a ticket (mark as used)
  async useTicket(
    account: AptosAccount,
    ticketId: number
  ): Promise<string> {
    if (this.demoMode) {
      // In demo mode, mark ticket as used and track usage
      const ticket = demoTickets.find(t => t.id === ticketId)
      if (!ticket) {
        throw new Error('Ticket not found')
      }
      
      if (ticket.is_used) {
        throw new Error('Ticket already used')
      }
      
      // Mark ticket as used
      ticket.is_used = true
      
      // Add usage event
      const usageEvent: TicketEvent = {
        id: `usage-${ticket.id}`,
        event_type: "used",
        show_id: ticket.show_id.toString(),
        seat_id: ticket.seat_id,
        buyer: ticket.owner,
        price: 0,
        timestamp: new Date().toISOString(),
        movie: ticket.movie,
        theater: ticket.theater,
        showtime: ticket.showtime
      }
      
      demoEvents.push(usageEvent)
      
      console.log('Demo mode: Ticket marked as used:', ticket)
      return 'demo-transaction-hash'
    }

    try {
      const payload = {
        function: `${this.moduleAddress}::${this.moduleName}::use_ticket`,
        type_arguments: [],
        arguments: [ticketId]
      }

      const transaction = await this.client.generateTransaction(account.address(), payload)
      const signedTxn = await this.client.signTransaction(account, transaction)
      const result = await this.client.submitTransaction(signedTxn)
      await this.client.waitForTransaction(result.hash)

      return result.hash
    } catch (error) {
      console.error('Error using ticket:', error)
      throw error
    }
  }

  // Generate QR code URL for a ticket
  generateQRCode(ticket: Ticket): string {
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

  // Helper method to generate time series data
  private generateTimeSeriesData(events: TicketEvent[]): any[] {
    const dateMap = new Map<string, { tickets: number; revenue: number }>()
    
    events.forEach(event => {
      const date = new Date(event.timestamp).toISOString().split('T')[0]
      const current = dateMap.get(date) || { tickets: 0, revenue: 0 }
      
      current.tickets += 1
      current.revenue += event.price
      
      dateMap.set(date, current)
    })
    
    return Array.from(dateMap.entries()).map(([date, data]) => ({
      date,
      tickets: data.tickets,
      revenue: data.revenue
    })).sort((a, b) => a.date.localeCompare(b.date))
  }
}

// Export singleton instance
export const ticketService = new TicketService()
