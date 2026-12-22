import { useQuery } from '@tanstack/react-query';
import React from 'react';

import type { Transaction } from 'types/api/transaction';

import useApiFetch from 'lib/api/useApiFetch';
import dayjs from 'lib/date/dayjs';

import { LIVE_UPDATE_INTERVAL_MS } from './charts/useDailyTxs';
import { DAY_TXS_QUERY_KEY, fetchDayTxs } from './charts/useDayTxs';

const DATE_CHECK_INTERVAL_MS = 30_000;
const EMPTY_TXS: Array<Transaction> = [];

const getUtcDate = () => dayjs.utc().format('YYYY-MM-DD');

// RoxChain home page: the transactions of today (UTC day, the same days as the daily transactions chart).
// They are read again every 10 seconds, and right away when the socket reports a new transaction (see LatestTxs).
export default function useTodayTxs() {
  const apiFetch = useApiFetch();
  const [ date, setDate ] = React.useState(getUtcDate);

  // follow the change of the day
  React.useEffect(() => {
    const timer = window.setInterval(() => setDate(getUtcDate()), DATE_CHECK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const query = useQuery({
    queryKey: [ ...DAY_TXS_QUERY_KEY, date, 'live' ],
    queryFn: async() => fetchDayTxs(apiFetch, date),
    refetchInterval: LIVE_UPDATE_INTERVAL_MS,
  });

  return React.useMemo(() => ({
    date,
    items: query.data?.items ?? EMPTY_TXS,
    count: query.data?.items.length ?? 0,
    // false when today has more transactions than were read: the count is then a lower bound
    isComplete: query.data?.isComplete ?? true,
    isPending: query.isPending,
  }), [ date, query.data, query.isPending ]);
}
