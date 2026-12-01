import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 minutes fresh cache
      gcTime: 1000 * 60 * 10, // 10 minutes memory persistence
      refetchOnWindowFocus: false,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});

export function invalidateFinancialCache(client: QueryClient = queryClient): void {
  client.invalidateQueries({ queryKey: ['transactions'] });
  client.invalidateQueries({ queryKey: ['accounts'] });
  client.invalidateQueries({ queryKey: ['budgets'] });
  client.invalidateQueries({ queryKey: ['savings'] });
  client.invalidateQueries({ queryKey: ['categories'] });
}

export function clearAllAppCache(): void {
  queryClient.clear();
}
