# Cyberpunk Crypto Trading Dashboard

## Overview

This is a full-stack cyberpunk-themed cryptocurrency trading dashboard built with React, Express, and TypeScript. It offers real-time cryptocurrency data visualization with a dark, neon-accented interface, inspired by retro-futuristic terminal aesthetics. Key features include live price data, candlestick charts, market sentiment, and Solana wallet integration for personalized portfolio tracking and user profiles. The project aims to provide an immersive command center experience for crypto trading.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend

- **Framework**: React 18 with TypeScript
- **State Management**: TanStack Query for server state
- **UI**: shadcn/ui components, Tailwind CSS with a custom cyberpunk theme
- **Design**: Dark gradients, neon accents, custom CSS effects (scanlines, CRT glow, matrix rain), and cyberpunk typography (Orbitron, Share Tech Mono, Roboto Mono).
- **Layout**: Responsive CSS Grid with header, left/right sidebars, and main content.

### Backend

- **Framework**: Express.js with TypeScript
- **Module System**: ES Modules
- **API**: Minimal REST API with `/api` prefix, utilizing middleware for JSON parsing and logging.
- **Storage**: In-memory `MemStorage` for user data, designed for easy extension to database-backed solutions.

### Data Storage

- **Database**: Drizzle ORM configured for PostgreSQL (via Neon serverless PostgreSQL).
- **Schema**: Users table with UUIDs, username, and password. Zod schemas for validation.
- **Migration**: Drizzle Kit for database migration management.

### Solana Wallet Integration

- **Backend Proxies**:
    - `/api/solana-rpc-proxy`: Bypasses CORS for Solana RPC calls (e.g., `getBalance`, `getTokenAccountsByOwner`).
    - `/api/jupiter-price-proxy`: Bypasses CORS for Jupiter Price API calls to fetch token prices.
- **Wallet Profiles API**: REST API for creating, fetching, updating, and deleting user profiles associated with Solana wallet addresses, including username management and uniqueness validation.
- **Frontend Wallet Infrastructure**:
    - `WalletContext`: Manages Solana wallet connection state (Phantom, Solflare), auto-reconnect, and event handling.
    - **Hooks**: `useWallet`, `useWalletBalance`, `usePortfolioAnalyzer` (top 3 token holdings, Jupiter Price API integration), `usePnLCalculator` (24h profit/loss), `useWalletProfile`.
- **Features**: Wallet connection, real-time blockchain data (SOL balance, token holdings), portfolio analysis, 24h PnL calculation, and user profiles with custom usernames.

### Trading Symbol Selection

- **Context**: `TradingSymbolContext` manages the globally selected trading symbol.
- **Backend Data Sourcing**:
    - **Primary: CryptoCompare API** for real-time prices and candlestick data (histominute endpoint with 5-minute aggregation).
    - **Fallback: CoinGecko API** for symbols not supported by CryptoCompare.
    - Proxy endpoints (`/api/crypto/price`, `/api/crypto/chart`) handle dynamic symbol requests with automatic fallback.
- **Geographic Constraints**: Replit servers are located in a region where Binance API returns 451 errors (geographic blocking). CryptoCompare successfully bypasses these restrictions.
- **Frontend**: Dynamic fetching and display of price/chart data based on selected symbol in `LeftSidebar`, `SolanaCandlestickChart`, and `MainContent`.
- **Supported Cryptocurrencies**: BTC, ETH, SOL (primary support), PUMP, ASTER (limited support via CoinGecko fallback).

## External Dependencies

- **Cryptocurrency Data APIs**:
    - **CryptoCompare API**: Primary data source for real-time prices, 24h stats, and historical candlestick data (OHLC).
    - **CoinGecko API**: Fallback data source for cryptocurrencies not available on CryptoCompare, and for altcoins like PUMP/ASTER.
    - **Fear & Greed Index API** (alternative.me): Market sentiment data.
- **Charting Libraries**:
    - Chart.js v4: Core charting.
    - chartjs-chart-financial: Candlestick/OHLC charts.
    - chartjs-adapter-date-fns & date-fns: Date handling for charts.
- **UI Component Libraries**:
    - Radix UI: Accessible, unstyled component primitives.
    - lucide-react: Icon library.
    - class-variance-authority, tailwind-merge, clsx: Styling utilities.
- **Database**: Neon serverless PostgreSQL (via @neondatabase/serverless).
- **ORM**: Drizzle ORM.
- **Development Tools**: Vite, tsx, esbuild, Replit integration plugins.