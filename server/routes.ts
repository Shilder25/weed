import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWalletProfileSchema } from "@shared/schema";

const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';
const FEAR_GREED_URL = 'https://api.alternative.me/fng/';

// Map trading symbols to CoinGecko IDs
const SYMBOL_TO_COINGECKO_ID: { [key: string]: string } = {
  'BTC/USD': 'bitcoin',
  'ETH/USD': 'ethereum',
  'SOL/USD': 'solana',
  'PUMP/USD': 'pump-fun',
  'ASTER/USD': 'aster-2'
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Proxy endpoint for CoinGecko price data (real-time)
  app.get('/api/crypto/price', async (req, res) => {
    try {
      const symbol = req.query.symbol as string || 'SOL/USD';
      const coinId = SYMBOL_TO_COINGECKO_ID[symbol];
      
      if (!coinId) {
        console.warn(`[Price] Unmapped symbol requested: ${symbol}`);
        return res.status(400).json({ error: `Symbol ${symbol} is not supported` });
      }
      
      const response = await fetch(
        `${COINGECKO_BASE_URL}/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch price data');
      }
      
      const data = await response.json();
      const coinData = data[coinId];
      
      if (!coinData) {
        console.error(`[Price] Invalid coinId or no data for: ${coinId} (symbol: ${symbol})`);
        return res.status(502).json({ error: `No price data available for ${symbol}` });
      }
      
      res.json({
        current_price: coinData.usd,
        price_change_24h: coinData.usd_24h_change || 0,
        price_change_percentage_24h: coinData.usd_24h_change || 0,
        total_volume: coinData.usd_24h_vol || 0,
        market_cap: coinData.usd_market_cap || 0,
      });
    } catch (error) {
      console.error('[Price] Error fetching price data:', error);
      // Only use fallback for network errors, not bad symbols
      res.status(500).json({
        error: 'Failed to fetch price data',
        fallback: {
          current_price: 199.20,
          price_change_24h: -3.27,
          price_change_percentage_24h: -1.64,
          total_volume: 3430000000,
          market_cap: 108290000000,
        }
      });
    }
  });

  // Proxy endpoint for CoinGecko market chart (candlestick-like data)
  app.get('/api/crypto/chart', async (req, res) => {
    try {
      const days = req.query.days as string || '1';
      const symbol = req.query.symbol as string || 'SOL/USD';
      const coinId = SYMBOL_TO_COINGECKO_ID[symbol];
      
      if (!coinId) {
        console.warn(`[Chart] Unmapped symbol requested: ${symbol}`);
        return res.status(400).json({ error: `Symbol ${symbol} is not supported` });
      }
      
      const response = await fetch(
        `${COINGECKO_BASE_URL}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}&interval=${days === '1' ? 'minutely' : 'hourly'}`
      );
      
      if (!response.ok) {
        console.error(`[Chart] CoinGecko API error for ${coinId} (symbol: ${symbol}): ${response.status}`);
        throw new Error('Failed to fetch chart data');
      }
      
      const data = await response.json();
      
      // Convert CoinGecko market chart data to candlestick format
      // Each price point is [timestamp, price]
      // We'll group them into OHLC candles
      const candles = [];
      const prices = data.prices || [];
      
      if (!prices || prices.length === 0) {
        console.error(`[Chart] No chart data available for ${coinId} (symbol: ${symbol})`);
        return res.status(502).json({ error: `No chart data available for ${symbol}` });
      }
      
      if (days === '1') {
        // For 1 day, group into 5-minute candles
        const interval = 5 * 60 * 1000; // 5 minutes
        for (let i = 0; i < prices.length; i += 5) {
          const group = prices.slice(i, Math.min(i + 5, prices.length));
          if (group.length > 0) {
            const open = group[0][1];
            const close = group[group.length - 1][1];
            const high = Math.max(...group.map((p: any[]) => p[1]));
            const low = Math.min(...group.map((p: any[]) => p[1]));
            
            candles.push({
              timestamp: group[0][0],
              open,
              high,
              low,
              close,
            });
          }
        }
      } else {
        // For longer periods, group into hourly candles
        const interval = 60 * 60 * 1000; // 1 hour
        for (let i = 0; i < prices.length; i += 4) {
          const group = prices.slice(i, Math.min(i + 4, prices.length));
          if (group.length > 0) {
            const open = group[0][1];
            const close = group[group.length - 1][1];
            const high = Math.max(...group.map((p: any[]) => p[1]));
            const low = Math.min(...group.map((p: any[]) => p[1]));
            
            candles.push({
              timestamp: group[0][0],
              open,
              high,
              low,
              close,
            });
          }
        }
      }
      
      res.json(candles);
    } catch (error) {
      console.error('[Chart] Error fetching chart data:', error);
      res.status(500).json({ error: 'Failed to fetch chart data' });
    }
  });

  // Proxy endpoint for Fear & Greed Index
  app.get('/api/crypto/fear-greed', async (req, res) => {
    try {
      const response = await fetch(FEAR_GREED_URL);
      
      if (!response.ok) {
        throw new Error('Failed to fetch Fear & Greed data');
      }
      
      const data = await response.json();
      const latest = data.data[0];
      
      res.json({
        value: parseInt(latest.value),
        classification: latest.value_classification,
        timestamp: parseInt(latest.timestamp) * 1000,
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch Fear & Greed data' });
    }
  });

  // Proxy endpoint for multiple crypto prices (for Live Market section)
  app.get('/api/crypto/market-prices', async (req, res) => {
    try {
      const response = await fetch(
        `${COINGECKO_BASE_URL}/simple/price?ids=bitcoin,ethereum,solana,pump-fun,aster-2&vs_currencies=usd&include_24hr_change=true`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch market prices');
      }
      
      const data = await response.json();
      
      const marketData = [
        {
          symbol: 'BTC/USD',
          price: data.bitcoin?.usd || 0,
          change: data.bitcoin?.usd_24h_change || 0,
        },
        {
          symbol: 'ETH/USD',
          price: data.ethereum?.usd || 0,
          change: data.ethereum?.usd_24h_change || 0,
        },
        {
          symbol: 'SOL/USD',
          price: data.solana?.usd || 0,
          change: data.solana?.usd_24h_change || 0,
        },
        {
          symbol: 'PUMP/USD',
          price: data['pump-fun']?.usd || 0,
          change: data['pump-fun']?.usd_24h_change || 0,
        },
        {
          symbol: 'ASTER/USD',
          price: data['aster-2']?.usd || 0,
          change: data['aster-2']?.usd_24h_change || 0,
        },
      ];
      
      res.json(marketData);
    } catch (error) {
      // Return fallback data with current real prices (as of Sep 30, 2025)
      res.json([
        { symbol: 'BTC/USD', price: 114082, change: 3.55 },
        { symbol: 'ETH/USD', price: 4112.48, change: 2.44 },
        { symbol: 'SOL/USD', price: 199.20, change: -1.64 },
        { symbol: 'PUMP/USD', price: 0.005493, change: -3.42 },
        { symbol: 'ASTER/USD', price: 1.91, change: 8.06 },
      ]);
    }
  });

  // Solana RPC Proxy - Required because public RPC blocks browser requests
  app.post('/api/solana-rpc-proxy', async (req, res) => {
    try {
      console.log('[Solana RPC Proxy] Received request:', req.body);
      
      const response = await fetch('https://api.mainnet-beta.solana.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req.body),
      });
      
      const data = await response.json();
      console.log('[Solana RPC Proxy] Sending response:', data);
      
      res.setHeader('Content-Type', 'application/json');
      res.json(data);
    } catch (error) {
      console.error('[Solana RPC Proxy] Error:', error);
      res.status(500).json({ 
        jsonrpc: '2.0', 
        error: { code: -32603, message: 'Internal error' }, 
        id: req.body.id 
      });
    }
  });

  // Jupiter Price API Proxy - Required because Jupiter blocks browser CORS requests
  app.get('/api/jupiter-price-proxy', async (req, res) => {
    try {
      const ids = req.query.ids as string;
      if (!ids) {
        return res.status(400).json({ error: 'Missing ids parameter' });
      }

      const response = await fetch(
        `https://price.jup.ag/v6/price?ids=${encodeURIComponent(ids)}`
      );

      if (!response.ok) {
        throw new Error(`Jupiter API error: ${response.status}`);
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error('[Jupiter Price Proxy] Error:', error);
      res.status(500).json({ error: 'Failed to fetch prices from Jupiter' });
    }
  });

  // Wallet Profile API Routes
  // NOTE: Production requires Solana signature verification to prove wallet ownership
  // on all write operations (POST/PUT/DELETE) to prevent unauthorized access
  
  // Create wallet profile
  app.post('/api/wallet/profile', async (req, res) => {
    try {
      const result = insertWalletProfileSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(422).json({ error: 'Validation failed', details: result.error.issues });
      }
      
      const profile = await storage.createWalletProfile(result.data);
      res.status(201).location(`/api/wallet/profile/${profile.walletAddress}`).json(profile);
    } catch (error: any) {
      console.error('Error creating wallet profile:', error);
      
      if (error.message?.includes('already exists')) {
        return res.status(409).json({ error: error.message });
      }
      
      res.status(500).json({ error: 'Failed to create wallet profile' });
    }
  });

  // Get wallet profile by address
  app.get('/api/wallet/profile/:walletAddress', async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const profile = await storage.getWalletProfile(walletAddress);
      
      if (!profile) {
        return res.status(404).json({ error: 'Wallet profile not found' });
      }
      
      res.json(profile);
    } catch (error: any) {
      console.error('Error fetching wallet profile:', error);
      res.status(500).json({ error: 'Failed to fetch wallet profile' });
    }
  });

  // Get wallet profile by username
  app.get('/api/wallet/profile/username/:username', async (req, res) => {
    try {
      const { username } = req.params;
      const profile = await storage.getWalletProfileByUsername(username);
      
      if (!profile) {
        return res.status(404).json({ error: 'Wallet profile not found' });
      }
      
      res.json(profile);
    } catch (error: any) {
      console.error('Error fetching wallet profile:', error);
      res.status(500).json({ error: 'Failed to fetch wallet profile' });
    }
  });

  // Update wallet profile
  app.put('/api/wallet/profile/:walletAddress', async (req, res) => {
    try {
      const { walletAddress } = req.params;
      
      // Remove walletAddress from body to prevent conflicts
      const { walletAddress: _, ...bodyWithoutAddress } = req.body;
      
      const result = insertWalletProfileSchema.partial().safeParse(bodyWithoutAddress);
      
      if (!result.success) {
        return res.status(422).json({ error: 'Validation failed', details: result.error.issues });
      }
      
      const profile = await storage.updateWalletProfile(walletAddress, result.data);
      
      if (!profile) {
        return res.status(404).json({ error: 'Wallet profile not found' });
      }
      
      res.json(profile);
    } catch (error: any) {
      console.error('Error updating wallet profile:', error);
      
      if (error.message?.includes('already exists')) {
        return res.status(409).json({ error: error.message });
      }
      
      res.status(500).json({ error: 'Failed to update wallet profile' });
    }
  });

  // Delete wallet profile
  app.delete('/api/wallet/profile/:walletAddress', async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const deleted = await storage.deleteWalletProfile(walletAddress);
      
      if (!deleted) {
        return res.status(404).json({ error: 'Wallet profile not found' });
      }
      
      res.status(204).send();
    } catch (error: any) {
      console.error('Error deleting wallet profile:', error);
      res.status(500).json({ error: 'Failed to delete wallet profile' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}