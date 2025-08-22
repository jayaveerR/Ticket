# Royaltix - Dynamic Decentralized Movie Ticketing DApp

A comprehensive decentralized movie ticketing platform built on the Aptos blockchain with **real-time dynamic data**, NFT tokens, QR codes, and automated royalty collection.

## 🎬 **Complete Dynamic System Features**

### ✅ **Real Blockchain Integration**
- **Live Data**: All data fetched from Aptos blockchain in real-time
- **Petra Wallet**: Full wallet integration with transaction signing
- **Smart Contracts**: Enhanced Move contracts with events and royalties
- **NFT Tokens**: Each ticket is a unique NFT with ownership tracking

### ✅ **Advanced Resale System**
- **Automatic Royalties**: 2% creator + 2% original owner royalty on every resale
- **Resale Limits**: Maximum 2 resales per ticket (A → B → C)
- **Real-time Tracking**: Every resale visible in dashboard with complete audit trail
- **Wallet Integration**: Petra wallet popup for all transactions

### ✅ **QR Code System**
- **Dynamic QR Codes**: Generated for each ticket with complete details
- **Theater Scanning**: QR codes contain movie, location, and ticket details
- **Usage Tracking**: Tickets marked as used when scanned at theater

### ✅ **Admin Panel**
- **Movie Management**: Create, edit, and manage movies
- **Dynamic Pricing**: Set and update ticket prices
- **Seat Management**: Control total seats and availability
- **Real-time Analytics**: Live dashboard with blockchain data

## 🏗️ **Architecture Overview**

### **Smart Contract (Move)**
```move
module royaltix::tickets {
    // Events for real-time tracking
    struct TicketMinted { ... }
    struct TicketResold { ... }
    struct TicketUsed { ... }
    struct MovieCreated { ... }
    
    // Core functions
    public entry fun create_movie(...)
    public entry fun mint_ticket(...)
    public entry fun resell_ticket(...)
    public entry fun use_ticket(...)
}
```

### **Frontend (Next.js + TypeScript)**
- **Dynamic Dashboard**: Real-time analytics from blockchain
- **Admin Panel**: Movie creation and management
- **Tickets Page**: QR codes and resale functionality
- **Wallet Integration**: Petra wallet connection

## 🚀 **Quick Start**

### **Prerequisites**
- Node.js 18+
- Petra Wallet extension
- Aptos CLI (for contract deployment)

### **1. Install Dependencies**
```bash
npm install
```

### **2. Start Development Server**
```bash
npm run dev
```

### **3. Access the Application**
- **Main App**: http://localhost:3003
- **Dashboard**: http://localhost:3003/dashboard
- **Admin Panel**: http://localhost:3003/admin
- **My Tickets**: http://localhost:3003/tickets

## 📊 **Dynamic Dashboard Features**

### **Real-time Analytics**
- **Live Data**: All metrics pulled from blockchain
- **Event Tracking**: Every mint, resale, and use event
- **Revenue Analytics**: Primary sales + royalty calculations
- **Interactive Charts**: Time series data visualization

### **Event Log Table**
```
Time (UTC) | Event | Show ID | Seat ID | Seller | Buyer | Price | Creator Royalty
21 Aug, 18:30 | TicketMinted | 101 | S1-R5-C7 | – | 0x123… | 50 | –
21 Aug, 20:00 | TicketResold | 101 | S1-R5-C7 | 0x123… | 0x456… | 70 | 1.4
22 Aug, 09:15 | TicketResold | 101 | S1-R5-C7 | 0x456… | 0x789… | 100 | 2.0
22 Aug, 18:40 | TicketUsed | 101 | S1-R5-C7 | – | 0x789… | – | –
```

### **Ticket History Modal**
- **Complete Timeline**: Full ticket lifecycle
- **Event Details**: Seller, buyer, prices, royalties
- **Summary Statistics**: Totals and calculations

## 🎫 **Ticket Lifecycle Example**

### **1. Primary Sale (Creator → Customer A)**
- Creator mints ticket for 50 APT
- Customer A receives NFT ticket
- `TicketMinted` event emitted

### **2. First Resale (Customer A → Customer B)**
- Customer A lists ticket for 70 APT
- Customer B purchases with Petra wallet
- Creator gets 1.4 APT royalty (2%)
- Original owner gets 1.4 APT royalty (2%)
- `TicketResold` event emitted

### **3. Second Resale (Customer B → Customer C)**
- Customer B lists ticket for 100 APT
- Customer C purchases with Petra wallet
- Creator gets 2.0 APT royalty (2%)
- Original owner gets 2.0 APT royalty (2%)
- `TicketResold` event emitted

### **4. At Theater (QR Scan)**
- Attendant scans QR code
- Ticket marked as used
- `TicketUsed` event emitted

## 🔧 **Smart Contract Deployment**

### **1. Deploy Move Contract**
```bash
cd blockchain
aptos move compile
aptos move publish --named-addresses royaltix=<your-address>
```

### **2. Update Environment**
Create `.env.local`:
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=<your-deployed-contract-address>
NEXT_PUBLIC_APTOS_NETWORK=mainnet
```

## 📱 **Wallet Integration**

### **Petra Wallet Setup**
1. Install Petra Wallet extension
2. Create or import account
3. Connect wallet in the app
4. Approve transactions when prompted

### **Transaction Flow**
1. **Connect Wallet**: Click "Connect Wallet" button
2. **Approve Transaction**: Petra popup appears
3. **Confirm Transaction**: Sign with your wallet
4. **Real-time Update**: Data updates immediately

## 🎯 **Key Features**

### **For Creators**
- ✅ **Transparent Tracking**: See every ticket transaction
- ✅ **Automatic Royalties**: Earn on every resale
- ✅ **Real-time Analytics**: Live dashboard with blockchain data
- ✅ **Admin Control**: Create and manage movies

### **For Customers**
- ✅ **Verified Tickets**: Blockchain-verified authenticity
- ✅ **Resale Market**: Legitimate secondary market
- ✅ **QR Codes**: Digital tickets with complete details
- ✅ **Wallet Integration**: Secure transactions with Petra

### **For Theaters**
- ✅ **QR Scanning**: Verify tickets at entry
- ✅ **Usage Tracking**: Mark tickets as used
- ✅ **Real-time Validation**: Check ticket authenticity

## 🔮 **Future Enhancements**

- **Real-time Notifications**: Live updates for events
- **Advanced Analytics**: Predictive insights
- **Multi-chain Support**: Cross-chain ticket trading
- **Mobile App**: Native mobile experience
- **API Integration**: Third-party integrations

## 📝 **Technical Stack**

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Blockchain**: Aptos, Move smart contracts
- **Wallet**: Petra Wallet integration
- **Charts**: Recharts for analytics
- **QR Codes**: Dynamic QR generation
- **State Management**: React hooks and context

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 **Support**

For support and questions, please open an issue on GitHub or contact the development team.

---

**🎉 Your dynamic ticket resale tracking system is now complete and ready for production!**



