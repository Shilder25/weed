import { useQuery } from '@tanstack/react-query';

export interface WalletProfile {
  id: number;
  walletAddress: string;
  username: string;
  createdAt: string;
}

export function useWalletProfile(walletAddress: string | null) {
  const { data: profile, isLoading, error, refetch } = useQuery<WalletProfile | null>({
    queryKey: ['/api/wallet/profile', walletAddress],
    enabled: !!walletAddress,
    retry: false,
  });

  return {
    profile,
    isLoading,
    error,
    hasProfile: !!profile,
    needsProfile: !isLoading && !error && !profile && !!walletAddress,
    refetch,
  };
}
