import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { Transaction, TransactionsResponseValidated } from 'types/api/transaction';

import useApiFetch from 'lib/api/useApiFetch';

// at most this many pages (50 transactions each) are read to collect the transactions of one day
const MAX_PAGES = 8;
const DATE_LENGTH = 'YYYY-MM-DD'.length;

export const DAY_TXS_QUERY_KEY = [ 'home', 'day_txs' ];

export interface DayTxs {
  items: Array<Transaction>;
  // false when the day has more transactions than were read
  isComplete: boolean;
}

// Reads the transactions of one (UTC) day, newest first: the list of validated transactions is walked
// page by page from the newest transaction until the day is covered.
export async function fetchDayTxs(apiFetch: ReturnType<typeof useApiFetch>, date: string): Promise<DayTxs> {
  const items: Array<Transaction> = [];
  let nextPageParams: TransactionsResponseValidated['next_page_params'] | undefined;

  for (let page = 0; page < MAX_PAGES; page++) {
    const response = await apiFetch('general:txs_validated', {
      queryParams: { filter: 'validated', ...nextPageParams },
    }) as TransactionsResponseValidated;

    for (const tx of response.items) {
      const txDate = tx.timestamp?.slice(0, DATE_LENGTH);
      if (!txDate) {
        continue;
      }
      if (txDate === date) {
        items.push(tx);
      } else if (txDate < date) {
        return { items, isComplete: true };
      }
    }

    if (!response.next_page_params) {
      return { items, isComplete: true };
    }
    nextPageParams = response.next_page_params;
  }

  return { items, isComplete: false };
}

interface Params {
  // UTC day, YYYY-MM-DD
  date: string | undefined;
  // number of transactions of that day; the list is read again only when it changes
  count: number;
  isEnabled?: boolean;
}

// RoxChain home page: the transactions of one past (UTC) day
export default function useDayTxs({ date, count, isEnabled = true }: Params) {
  const apiFetch = useApiFetch();

  return useQuery({
    queryKey: [ ...DAY_TXS_QUERY_KEY, date, count ],
    queryFn: async() => date ? fetchDayTxs(apiFetch, date) : { items: [], isComplete: true },
    enabled: isEnabled && Boolean(date) && count > 0,
    // a past day does not change anymore
    staleTime: Infinity,
    // keep showing the previous day while the next one loads, so the chart does not blink
    placeholderData: keepPreviousData,
  });
}
