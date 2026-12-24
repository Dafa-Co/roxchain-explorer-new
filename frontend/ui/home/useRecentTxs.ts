import useApiQuery from 'lib/api/useApiQuery';

// RoxChain home page: the most recent validated transactions (one page, 50 items),
// shared by the average fee stat and the transaction types chart
export default function useRecentTxs() {
  return useApiQuery('general:txs_validated', {
    queryParams: { filter: 'validated' },
    queryOptions: {
      refetchOnMount: false,
      refetchInterval: 10_000,
    },
  });
}
