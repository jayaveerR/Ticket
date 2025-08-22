module royaltix::tickets {
    use std::signer;
    use std::string;
    use std::vector;

    struct Ticket has store, drop, copy {
        id: u64,
        show_id: u64,
        seat_id: string::String,
        movie: string::String,
        price: u64,
        resale_count: u8,
        owner: address,
        is_used: bool,
        max_resales: u8,
    }

    struct Movie has store, drop, copy {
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
    }

    public entry fun init(account: &signer) {
        let account_addr = signer::address_of(account);
        move_to(account, TicketsStore { 
            tickets: vector::empty<Ticket>(), 
            movies: vector::empty<Movie>(),
            next_ticket_id: 0,
            next_movie_id: 0,
        });
    }

    public entry fun create_movie(
        account: &signer,
        title: string::String,
        description: string::String,
        price: u64,
        total_seats: u64
    ) acquires TicketsStore {
        let account_addr = signer::address_of(account);
        let store = borrow_global_mut<TicketsStore>(account_addr);
        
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
    }

    public entry fun mint_ticket(
        account: &signer,
        movie_id: u64,
        seat_id: string::String,
        buyer_address: address
    ) acquires TicketsStore {
        let account_addr = signer::address_of(account);
        let store = borrow_global_mut<TicketsStore>(account_addr);
        
        let movies = &mut store.movies;
        let i = 0;
        let len = vector::length(movies);
        let movie_found = false;
        let movie_title = string::utf8(b"");
        let movie_price = 0u64;
        
        while (i < len) {
            let movie = vector::borrow_mut(movies, i);
            if (movie.id == movie_id && movie.is_active && movie.available_seats > 0) {
                movie_found = true;
                movie_title = movie.title;
                movie_price = movie.price;
                movie.available_seats = movie.available_seats - 1;
                break
            };
            i = i + 1;
        };
        
        assert!(movie_found, 1);
        
        let ticket_id = store.next_ticket_id;
        store.next_ticket_id = ticket_id + 1;
        
        let t = Ticket { 
            id: ticket_id,
            show_id: movie_id,
            seat_id,
            movie: movie_title,
            price: movie_price,
            resale_count: 0,
            owner: buyer_address,
            is_used: false,
            max_resales: 2,
        };
        
        vector::push_back<Ticket>(&mut store.tickets, t);
    }

    public entry fun resell_ticket(
        seller: &signer,
        ticket_id: u64,
        new_price: u64,
        buyer_address: address
    ) acquires TicketsStore {
        let seller_addr = signer::address_of(seller);
        let store = borrow_global_mut<TicketsStore>(seller_addr);
        
        let tickets = &mut store.tickets;
        let i = 0;
        let len = vector::length(tickets);
        
        while (i < len) {
            let ticket = vector::borrow_mut(tickets, i);
            if (ticket.id == ticket_id && ticket.owner == seller_addr && !ticket.is_used) {
                assert!(ticket.resale_count < ticket.max_resales, 1);
                
                ticket.owner = buyer_address;
                ticket.price = new_price;
                ticket.resale_count = ticket.resale_count + 1;
                return
            };
            i = i + 1;
        };
        abort 2
    }

    public entry fun use_ticket(
        account: &signer,
        ticket_id: u64
    ) acquires TicketsStore {
        let account_addr = signer::address_of(account);
        let store = borrow_global_mut<TicketsStore>(account_addr);
        
        let tickets = &mut store.tickets;
        let i = 0;
        let len = vector::length(tickets);
        
        while (i < len) {
            let ticket = vector::borrow_mut(tickets, i);
            if (ticket.id == ticket_id && ticket.owner == account_addr && !ticket.is_used) {
                ticket.is_used = true;
                return
            };
            i = i + 1;
        };
        abort 3
    }

    public fun get_ticket_count(addr: address): u64 acquires TicketsStore {
        let store = borrow_global<TicketsStore>(addr);
        vector::length<Ticket>(&store.tickets) as u64
    }

    public fun get_movie_count(addr: address): u64 acquires TicketsStore {
        let store = borrow_global<TicketsStore>(addr);
        vector::length<Movie>(&store.movies) as u64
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
