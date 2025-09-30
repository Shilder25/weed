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