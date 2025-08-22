module royaltix::tickets {
    use std::signer;
    use std::string;
    use std::vector;
    use std::event;
    use std::option;
    use std::timestamp;

    // NFT Token for ticket ownership
    struct TicketNFT has key, store, drop, copy {
        id: u64,
        show_id: u64,
        seat_id: string::String,
        movie: string::String,
        theater: string::String,
        showtime: string::String,
        location: string::String,
        price: u64,
        resale_count: u8,
        max_resales: u8,
        is_used: bool,
        qr_code: string::String,
    }

    // Events for tracking ticket lifecycle
    struct TicketMinted has drop, store {
        show_id: u64,
        seat_id: string::String,
        to: address,
        price: u64,
        timestamp: u64,
        qr_code: string::String,
    }

    struct TicketResold has drop, store {
        show_id: u64,
        seat_id: string::String,
        from: address,
        to: address,
        price: u64,
        royalty_to_creator: u64,
        royalty_to_original_owner: u64,
        resale_count: u8,
        timestamp: u64,
    }

    struct TicketUsed has drop, store {
        show_id: u64,
        seat_id: string::String,
        by: address,
        timestamp: u64,
    }

    struct MovieCreated has drop, store {
        movie_id: u64,
        title: string::String,
        description: string::String,
        price: u64,
        total_seats: u64,
        creator: address,
        timestamp: u64,
    }

    struct Ticket {
        id: u64,
        show_id: u64,
        seat_id: string::String,
        movie: string::String,
        theater: string::String,
        showtime: string::String,
        location: string::String,
        price: u64,
        resale_count: u8,
        owner: address,
        is_used: bool,
        max_resales: u8,
        qr_code: string::String,
    }

    struct Movie {
        id: u64,
        title: string::String,
        description: string::String,
        price: u64,
        total_seats: u64,
        available_seats: u64,
        creator: address,
        is_active: bool,
    }

    struct TicketsStore has key {
        tickets: vector<Ticket>,
        movies: vector<Movie>,
        next_ticket_id: u64,
        next_movie_id: u64,
        creator_royalty_percentage: u64, // in basis points (e.g., 200 = 2%)
        original_owner_royalty_percentage: u64, // 2% for original owner
        max_resales_per_ticket: u8,
    }

    struct EventStore has key {
        ticket_minted_events: event::EventHandle<TicketMinted>,
        ticket_resold_events: event::EventHandle<TicketResold>,
        ticket_used_events: event::EventHandle<TicketUsed>,
        movie_created_events: event::EventHandle<MovieCreated>,
    }

    public entry fun init(account: &signer) {
        let account_addr = signer::address_of(account);
        move_to(account, TicketsStore { 
            tickets: vector::empty<Ticket>(), 
            movies: vector::empty<Movie>(),
            next_ticket_id: 0,
            next_movie_id: 0,
            creator_royalty_percentage: 200, // 2% royalty
            original_owner_royalty_percentage: 200, // 2% for original owner
            max_resales_per_ticket: 2,
        });
        move_to(account, EventStore {
            ticket_minted_events: event::new_event_handle<TicketMinted>(account),
            ticket_resold_events: event::new_event_handle<TicketResold>(account),
            ticket_used_events: event::new_event_handle<TicketUsed>(account),
            movie_created_events: event::new_event_handle<MovieCreated>(account),
        });
    }

    // Admin function to create a new movie
    public entry fun create_movie(
        account: &signer,
        title: string::String,
        description: string::String,
        price: u64,
        total_seats: u64
    ) {
        let account_addr = signer::address_of(account);
        let store = borrow_global_mut<TicketsStore>(account_addr);
        let event_store = borrow_global_mut<EventStore>(account_addr);
        
        let movie_id = store.next_movie_id;
        store.next_movie_id = movie_id + 1;
        
        let movie = Movie {
            id: movie_id,
            title,
            description,
            price,
            total_seats,
            available_seats: total_seats,
            creator: account_addr,
            is_active: true,
        };
        
        vector::push_back<Movie>(&mut store.movies, movie);
        
        // Emit movie created event
        event::emit_event(&mut event_store.movie_created_events, MovieCreated {
            movie_id,
            title: string::utf8(title),
            description: string::utf8(description),
            price,
            total_seats,
            creator: account_addr,
            timestamp: timestamp::now_seconds(),
        });
    }

    // Mint a ticket for a specific movie
    public entry fun mint_ticket(
        account: &signer,
        movie_id: u64,
        seat_id: string::String,
        buyer_address: address
    ) {
        let account_addr = signer::address_of(account);
        let store = borrow_global_mut<TicketsStore>(account_addr);
        let event_store = borrow_global_mut<EventStore>(account_addr);
        
        // Find the movie
        let movies = &mut store.movies;
        let i = 0;
        let len = vector::length(movies);
        let movie_found = false;
        let movie_title = string::utf8(b"");
        let movie_theater = string::utf8(b"Royaltix Theater");
        let movie_showtime = string::utf8(b"2024-01-15T19:00:00Z");
        let movie_location = string::utf8(b"123 Movie Street, City");
        let movie_price = 0u64;
        
        while (i < len) {
            let movie = vector::borrow_mut(movies, i);
            if (movie.id == movie_id && movie.is_active && movie.available_seats > 0) {
                movie_found = true;
                movie_title = movie.title;
                movie_theater = string::utf8(b"Royaltix Theater");
                movie_showtime = string::utf8(b"2024-01-15T19:00:00Z");
                movie_location = string::utf8(b"123 Movie Street, City");
                movie_price = movie.price;
                movie.available_seats = movie.available_seats - 1;
                break
            };
            i = i + 1;
        };
        
        assert!(movie_found, 1); // Movie not found or no seats available
        
        let ticket_id = store.next_ticket_id;
        store.next_ticket_id = ticket_id + 1;
        
        // Generate QR code data
        let qr_data = string::utf8(b"");
        qr_data = string::append(qr_data, string::utf8(b"Ticket ID: "));
        qr_data = string::append(qr_data, string::utf8((ticket_id as u64).to_string()));
        qr_data = string::append(qr_data, string::utf8(b" | Movie: "));
        qr_data = string::append(qr_data, movie_title);
        qr_data = string::append(qr_data, string::utf8(b" | Seat: "));
        qr_data = string::append(qr_data, seat_id);
        qr_data = string::append(qr_data, string::utf8(b" | Location: "));
        qr_data = string::append(qr_data, movie_location);
        
        let t = Ticket { 
            id: ticket_id,
            show_id: movie_id,
            seat_id,
            movie: movie_title,
            theater: movie_theater,
            showtime: movie_showtime,
            location: movie_location,
            price: movie_price,
            resale_count: 0,
            owner: buyer_address,
            is_used: false,
            max_resales: store.max_resales_per_ticket,
            qr_code: qr_data,
        };
        
        vector::push_back<Ticket>(&mut store.tickets, t);
        
        // Emit mint event
        event::emit_event(&mut event_store.ticket_minted_events, TicketMinted {
            show_id: movie_id,
            seat_id,
            to: buyer_address,
            price: movie_price,
            timestamp: timestamp::now_seconds(),
            qr_code: qr_data,
        });
    }

    // Resell a ticket
    public entry fun resell_ticket(
        seller: &signer,
        ticket_id: u64,
        new_price: u64,
        buyer_address: address
    ) {
        let seller_addr = signer::address_of(seller);
        let store = borrow_global_mut<TicketsStore>(seller_addr);
        let event_store = borrow_global_mut<EventStore>(seller_addr);
        
        let tickets = &mut store.tickets;
        let i = 0;
        let len = vector::length(tickets);
        
        while (i < len) {
            let ticket = vector::borrow_mut(tickets, i);
            if (ticket.id == ticket_id && ticket.owner == seller_addr && !ticket.is_used) {
                // Check if max resales reached
                assert!(ticket.resale_count < ticket.max_resales, 1);
                
                // Calculate royalties
                let creator_royalty = (new_price * store.creator_royalty_percentage) / 10000;
                let original_owner_royalty = (new_price * store.original_owner_royalty_percentage) / 10000;
                
                // Update ticket
                ticket.owner = buyer_address;
                ticket.price = new_price;
                ticket.resale_count = ticket.resale_count + 1;
                
                // Emit resale event
                event::emit_event(&mut event_store.ticket_resold_events, TicketResold {
                    show_id: ticket.show_id,
                    seat_id: ticket.seat_id,
                    from: seller_addr,
                    to: buyer_address,
                    price: new_price,
                    royalty_to_creator: creator_royalty,
                    royalty_to_original_owner: original_owner_royalty,
                    resale_count: ticket.resale_count,
                    timestamp: timestamp::now_seconds(),
                });
                
                return
            };
            i = i + 1;
        };
        abort 2 // Ticket not found or not owned by seller
    }

    // Use a ticket (QR scan at theater)
    public entry fun use_ticket(
        account: &signer,
        ticket_id: u64
    ) {
        let account_addr = signer::address_of(account);
        let store = borrow_global_mut<TicketsStore>(account_addr);
        let event_store = borrow_global_mut<EventStore>(account_addr);
        
        let tickets = &mut store.tickets;
        let i = 0;
        let len = vector::length(tickets);
        
        while (i < len) {
            let ticket = vector::borrow_mut(tickets, i);
            if (ticket.id == ticket_id && ticket.owner == account_addr && !ticket.is_used) {
                ticket.is_used = true;
                
                // Emit used event
                event::emit_event(&mut event_store.ticket_used_events, TicketUsed {
                    show_id: ticket.show_id,
                    seat_id: ticket.seat_id,
                    by: account_addr,
                    timestamp: timestamp::now_seconds(),
                });
                
                return
            };
            i = i + 1;
        };
        abort 3 // Ticket not found or not owned by user
    }

    // Get functions for frontend
    public fun get_ticket_count(addr: address): u64 acquires TicketsStore {
        let store = borrow_global<TicketsStore>(addr);
        vector::length<Ticket>(&store.tickets) as u64
    }

    public fun get_movie_count(addr: address): u64 acquires TicketsStore {
        let store = borrow_global<TicketsStore>(addr);
        vector::length<Movie>(&store.movies) as u64
    }

    public fun get_ticket(addr: address, ticket_id: u64): Option<Ticket> acquires TicketsStore {
        let store = borrow_global<TicketsStore>(addr);
        let tickets = &store.tickets;
        let i = 0;
        let len = vector::length(tickets);
        
        while (i < len) {
            let ticket = vector::borrow(tickets, i);
            if (ticket.id == ticket_id) {
                return option::some(*ticket)
            };
            i = i + 1;
        };
        option::none<Ticket>()
    }

    public fun get_all_tickets(addr: address): vector<Ticket> acquires TicketsStore {
        let store = borrow_global<TicketsStore>(addr);
        *&store.tickets
    }

    public fun get_all_movies(addr: address): vector<Movie> acquires TicketsStore {
        let store = borrow_global<TicketsStore>(addr);
        *&store.movies
    }

    public fun get_tickets_by_owner(addr: address, owner: address): vector<Ticket> acquires TicketsStore {
        let store = borrow_global<TicketsStore>(addr);
        let tickets = &store.tickets;
        let result = vector::empty<Ticket>();
        let i = 0;
        let len = vector::length(tickets);
        
        while (i < len) {
            let ticket = vector::borrow(tickets, i);
            if (ticket.owner == owner) {
                vector::push_back<Ticket>(&mut result, *ticket);
            };
            i = i + 1;
        };
        result
    }
}


