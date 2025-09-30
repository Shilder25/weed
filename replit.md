# Cyberpunk Crypto Trading Dashboard

## Overview

This is a full-stack cyberpunk-themed cryptocurrency trading dashboard built with React, Express, and TypeScript. The application features a dark, neon-accented interface inspired by retro-futuristic terminal aesthetics (NSDEX design), providing real-time cryptocurrency data visualization with an immersive command center experience.

The dashboard displays live Solana (SOL) price data from Binance, candlestick charts, market sentiment indicators, and various cyberpunk-styled UI components including matrix rain effects, particle animations, and glowing neon borders.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state and data fetching
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom cyberpunk theme configuration
- **Build Tool**: Vite for fast development and optimized production builds

**Design System**:
- Custom cyberpunk color palette with neon blue (#00d4ff), success green (#00ff88), and danger red (#ff0044)
- Dark gradient backgrounds (#0a0a1a to #1a1a2e)
- Custom CSS effects including scanlines, CRT glow, and matrix rain animations
- Typography using Orbitron, Share Tech Mono, and Roboto Mono fonts

**Layout Structure**:
- CSS Grid-based responsive layout with header, left sidebar (20%), main content (60%), right sidebar (20%), and footer
- Mobile-responsive with overlay layout for smaller screens

### Backend Architecture

**Framework**: Express.js with TypeScript
- **Module System**: ES Modules (type: "module")
- **Development Server**: tsx for TypeScript execution in development
- **Production Build**: esbuild for fast bundling

**Server Structure**:
- Minimal REST API setup with `/api` prefix routing
- In-memory storage implementation (MemStorage class) for user data
- Middleware for JSON parsing, URL encoding, and request logging
- Integration with Vite dev server in development mode

**Storage Interface**:
- `IStorage` interface defining CRUD operations for users
- `MemStorage` implementation using in-memory Map storage
- Designed for easy extension to database-backed storage

### Data Storage Solutions

**Database Setup**:
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Database Provider**: Neon serverless PostgreSQL (via @neondatabase/serverless)
- **Schema Location**: `shared/schema.ts` for shared type definitions
- **Migration Management**: Drizzle Kit with migrations directory

**Current Schema**:
- Users table with UUID primary keys, username (unique), and password fields
- Zod schemas for validation (insertUserSchema)
- Type-safe database operations with TypeScript inference

**Note**: The storage layer currently uses in-memory implementation but is configured for PostgreSQL database integration via Drizzle.

### External Dependencies

**Cryptocurrency Data APIs**:
- **Binance Public API**: Real-time SOL/USDT price data, 24-hour statistics, and historical candlestick data
- **Binance WebSocket**: Live price updates via WSS connection for real-time price streaming
- **CoinGecko API**: Backup data source for cryptocurrency information
- **Fear & Greed Index API**: Market sentiment data from alternative.me

**Charting Libraries**:
- **Chart.js v4**: Core charting functionality
- **chartjs-chart-financial**: Financial candlestick and OHLC chart types
- **chartjs-adapter-date-fns**: Time-scale axis support
- **date-fns**: Date manipulation and formatting

**UI Component Libraries**:
- **Radix UI**: Comprehensive set of accessible, unstyled component primitives (accordion, dialog, dropdown, popover, tabs, etc.)
- **lucide-react**: Icon library for UI elements
- **class-variance-authority**: Type-safe variant styling
- **tailwind-merge & clsx**: Utility for combining Tailwind classes

**Development Tools**:
- **Replit Integration**: Vite plugins for runtime error overlay, cartographer, and dev banner
- **TypeScript**: Strict type checking with path aliases (@/, @shared/, @assets/)

**API Integration Pattern**:
- Custom `cryptoApi.ts` module handles all external API calls
- WebSocket connection management for real-time data
- Query-based data fetching with automatic refetching intervals
- Error handling and fallback mechanisms for API failures

## Solana Wallet Integration

### Overview
The application integrates with Solana wallets (Phantom, Solflare) to provide personalized portfolio tracking, custom usernames, and real-time blockchain data.

### Architecture

**Backend - Solana RPC Proxy**:
- Critical proxy endpoint at `/api/solana-rpc-proxy` to bypass browser CORS restrictions
- Public Solana RPC endpoints (api.mainnet-beta.solana.com) block browser requests with 403 errors
- Backend acts as intermediary: browser → Express proxy → Solana RPC → browser
- Handles all JSON-RPC methods: getBalance, getTokenAccountsByOwner, etc.
- Note: May encounter 429 rate limiting errors from public RPC (normal behavior)
- Implementation: POST handler forwards requests to https://api.mainnet-beta.solana.com

**Backend - Jupiter Price API Proxy**:
- Proxy endpoint at `/api/jupiter-price-proxy` to bypass browser CORS restrictions
- Jupiter Price API (price.jup.ag) blocks direct browser requests with CORS errors
- Backend forwards GET requests with mint addresses to Jupiter API
- Returns token price data to frontend
- Implementation: GET handler forwards to https://price.jup.ag/v6/price

**Backend - Wallet Profiles**:
- Wallet profile schema with walletAddress (unique), username (unique), timestamps
- REST API routes:
  - `GET /api/wallet/profile/:address` - Fetch profile by wallet address
  - `POST /api/wallet/profile` - Create new profile (returns 201, 409 on duplicate)
  - `PUT /api/wallet/profile/:address` - Update existing profile (returns 200, 404 if not found, 409 on duplicate username)
  - `DELETE /api/wallet/profile/:address` - Delete profile (returns 204, 404 if not found)
- In-memory storage with MemStorage implementation
- Proper HTTP status codes: 200 (updated), 201 (created), 204 (deleted), 404 (not found), 409 (conflict), 422 (validation error)

**Frontend - Wallet Infrastructure**:
- `WalletContext`: Manages wallet connection state, auto-reconnect, late-injection detection
- Direct Solana JSON-RPC calls (avoiding Buffer polyfills in browser)
- Wallet event handling: connect, disconnect, accountChanged
- localStorage persistence for auto-reconnect across sessions

**Hooks**:
- `useWallet`: Wallet connection state and control
- `useWalletBalance`: SOL balance and USD conversion (Binance price)
- `usePortfolioAnalyzer`: Top 3 token holdings by USD value
  - Supports native SOL, SPL tokens, and Token-2022
  - Jupiter Price API integration for token pricing
  - Aggregates balances across multiple token accounts
  - Filters out NFTs (decimals === 0)
- `usePnLCalculator`: 24h profit/loss calculation using historical SOL prices
- `useWalletProfile`: Profile management with auto-prompt for new wallets

**UI Components**:
- `RightSidebar`: Wallet connection UI, balance display, PnL, top holdings
  - PROFILE button disabled during profile loading to prevent race conditions
- `UsernameDialog`: Profile creation/editing with username validation (3-20 chars, alphanumeric + underscore)
  - Auto-prompt for new wallet connections (dismissible)
  - Manual reopen via PROFILE button for editing
  - Supports both create (POST) and edit (PUT) modes
  - Form synchronization via useEffect to show current username when editing
  - Uses `hasProfile` to determine edit mode (eliminates race conditions)
  - Cache invalidation after profile creation/update

### Features

1. **Wallet Connection**:
   - Detects Phantom/Solflare wallets via window.solana
   - Auto-reconnect on page reload
   - Late wallet injection handling (polls for provider)
   - Proper cleanup of event listeners

2. **Real-time Blockchain Data**:
   - Native SOL balance via Solana RPC getBalance
   - Token holdings via getTokenAccountsByOwner (SPL + Token-2022)
   - USD conversion using Binance SOL price
   - 30-60 second polling intervals for balance updates

3. **Portfolio Analysis**:
   - Top 3 holdings ranked by USD value
   - Jupiter Price API for accurate token pricing
   - Per-mint balance aggregation
   - Percentage distribution visualization

4. **24h PnL Calculation**:
   - Uses historical SOL price from chart data
   - Approximates other tokens as constant (MVP limitation)
   - Shows percentage change with color coding (green/red)

5. **User Profiles**:
   - Custom usernames for wallet addresses
   - Profile persistence in backend storage
   - Auto-prompt on first wallet connection
   - Username uniqueness validation
   - Profile editing via PROFILE button (updates username)
   - Race condition prevention: PROFILE button disabled during loading

### Manual Testing Instructions

**Prerequisites**:
- Install Phantom or Solflare wallet extension
- Have a Solana wallet with some SOL/tokens for testing

**Test Flow**:
1. **Wallet Connection**:
   - Open the dashboard
   - Click "CONNECT WALLET" button in RightSidebar
   - Approve connection in wallet popup
   - Verify wallet address displays (truncated: XXXX...XXXX)

2. **Profile Creation** (first-time wallets):
   - Username dialog should auto-appear
   - Enter a custom username (3-20 characters, alphanumeric + underscore)
   - Click "CREATE PROFILE"
   - Verify username displays instead of wallet address
   - Verify "Elite Member" status shows

3. **Balance Display**:
   - Verify SOL balance displays in USD
   - Check for loading spinner during fetch
   - Verify balance updates periodically (30s)

4. **Portfolio Holdings**:
   - Verify "TOP HOLDINGS" card shows when connected
   - Check top 3 tokens by USD value display
   - Verify percentage bars and USD values
   - Verify total portfolio value at bottom

5. **24h PnL**:
   - Check PnL percentage displays
   - Verify color: green for positive, red for negative
   - Verify loading spinner during calculation

6. **Profile Management**:
   - Click "PROFILE" button to edit username (button disabled while profile loads)
   - Dialog shows current username pre-filled in input field
   - Update username and click "UPDATE PROFILE"
   - Verify updated username displays in header
   - Dismiss dialog and verify it doesn't auto-reappear
   - Reconnect wallet and verify profile loads automatically

7. **Disconnect**:
   - Click "DISCONNECT" button
   - Verify UI returns to "CONNECT WALLET" state
   - Verify holdings and balance clear

**Known Limitations**:
- PnL calculation only uses SOL historical prices (other tokens assumed constant)
- Token symbols show as truncated mint addresses (except SOL)
- Phantom/Solflare extension required (no WalletConnect yet)
- Mainnet Solana RPC endpoint (may have rate limits)

## Trading Symbol Selection

### Overview
The Live Market panel in the left sidebar displays cryptocurrency price tickers that users can click to change the trading symbol displayed in the main chart and price statistics area. The system now supports real-time data for multiple cryptocurrencies.

### Architecture

**Context Management**:
- `TradingSymbolContext` (`client/src/contexts/TradingSymbolContext.tsx`): Provides global state for selected trading symbol
- Default symbol: 'SOL/USD'
- Wrapped in App.tsx to provide context to all components

**Backend - Symbol Mapping**:
- `SYMBOL_TO_COINGECKO_ID` mapping in `server/routes.ts`:
  - BTC/USD → bitcoin
  - ETH/USD → ethereum
  - SOL/USD → solana
  - PUMP/USD → pump-fun
  - ASTER/USD → aster-2
- Proxy endpoints accept `symbol` query parameter for dynamic data fetching
- `/api/crypto/price?symbol=BTC/USD` - Returns real-time price for any supported symbol
- `/api/crypto/chart?symbol=BTC/USD&days=1` - Returns candlestick data for any supported symbol
- Error handling: Returns 400 for unmapped symbols, 502 for invalid coin data, 500 for network errors

**Frontend - Dynamic Data Fetching**:
- `getRealTimePrice(symbol)`: Fetches price data for any symbol from backend proxy
- `getRealTimeCandles(timeframe, symbol)`: Fetches chart data for any symbol from backend proxy
- Query keys include `selectedSymbol` to trigger refetch on symbol change
- Error handling: Only falls back to SOL data when explicitly requesting SOL/USD

**UI Components**:
- `LeftSidebar`: Live Market tickers are clickable with visual selection indicator
  - Selected ticker shows primary background color and cyber-border
  - Hover/active elevation interactions for feedback
  - Updates selectedSymbol in context on click
- `SolanaCandlestickChart`: Consumes selectedSymbol to fetch and display dynamic chart data
  - Chart title, dataset label, and loading messages reflect selected symbol
  - Query automatically refetches when symbol changes
  - Displays actual data for selected cryptocurrency (BTC chart for BTC/USD, ETH chart for ETH/USD, etc.)
- `MainContent`: Consumes selectedSymbol to fetch and display dynamic price data
  - Price card displays actual price for selected symbol
  - 24h change, volume, and market cap reflect selected cryptocurrency
  - WebSocket live price only works for SOL/USD (other symbols use polling)

**Supported Cryptocurrencies**:
- Bitcoin (BTC/USD)
- Ethereum (ETH/USD)
- Solana (SOL/USD) - includes WebSocket live price
- Pump.fun (PUMP/USD)
- Aster (ASTER/USD)

**Data Source**:
- CoinGecko API for price and chart data
- Binance WebSocket for SOL/USD live price updates
- All symbols use real market data from CoinGecko

**Future Enhancements**:
- WebSocket support: Extend real-time price streaming to other symbols (currently SOL-only)
- URL/localStorage persistence: Save selected symbol across sessions
- Additional cryptocurrencies: Add more symbol mappings as needed