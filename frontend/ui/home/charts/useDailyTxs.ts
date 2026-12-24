import useApiQuery from 'lib/api/useApiQuery';

export const LIVE_UPDATE_INTERVAL_MS = 10_000;

// RoxChain home page: transactions per day, shared by the bar chart and the transaction types chart.
// It is read again every 10 seconds, so both charts follow the chain without a page reload.
export default function useDailyTxs() {
  return useApiQuery('general:stats_charts_txs', {
    queryOptions: {
      refetchOnMount: false,
      refetchInterval: LIVE_UPDATE_INTERVAL_MS,
    },
  });
}
