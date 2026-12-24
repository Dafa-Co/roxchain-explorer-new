import React from 'react';

import type { Transaction, TransactionType } from 'types/api/transaction';

import dayjs from 'lib/date/dayjs';
import type { DonutSegment } from 'ui/shared/DonutChart';
import DonutChart from 'ui/shared/DonutChart';

import useRecentTxs from '../useRecentTxs';
import useTodayTxs from '../useTodayTxs';
import ChartPanel from './ChartPanel';
import useDailyTxs from './useDailyTxs';
import useDayTxs from './useDayTxs';

const EMPTY_TXS: Array<Transaction> = [];

// the first matching type wins, same priority as the transaction type tag
const CATEGORIES: Array<Omit<DonutSegment, 'value'> & { id: TransactionType | 'other' }> = [
  { id: 'token_transfer', label: 'Token transfers', color: { _light: 'blue.800', _dark: 'blue.200' } },
  { id: 'contract_call', label: 'Contract calls', color: { _light: 'blue.500', _dark: 'blue.500' } },
  { id: 'coin_transfer', label: 'Coin transfers', color: { _light: 'blue.200', _dark: 'blue.700' } },
  { id: 'contract_creation', label: 'Contract creations', color: { _light: 'teal.400', _dark: 'teal.300' } },
  { id: 'other', label: 'Other', color: { _light: 'gray.300', _dark: 'gray.600' } },
];
const PRIORITY: Array<TransactionType> = [ 'token_transfer', 'contract_creation', 'contract_call', 'coin_transfer' ];

// RoxChain home page: donut chart of the transaction types of today, counted live; on a day without transactions
// yet it shows the latest day that has some. The number in the middle is that day's bar in the daily transactions
// chart, so both charts always agree. When something changes the number rolls and the ring glides to its new shape.
const TxTypesChart = () => {
  const dailyQuery = useDailyTxs();
  const recentTxsQuery = useRecentTxs();
  const today = useTodayTxs();

  // today when it has transactions, otherwise the latest earlier day that has some
  const day = React.useMemo(() => {
    if (today.count > 0) {
      return { date: today.date, count: today.count, isToday: true, isLowerBound: !today.isComplete };
    }
    const days = [ ...(dailyQuery.data?.chart_data ?? []) ]
      .filter((item) => item.date < today.date)
      .sort((a, b) => b.date.localeCompare(a.date));
    const picked = days.find((item) => Number(item.transactions_count ?? 0) > 0) ?? days[0];
    if (!picked) {
      return;
    }
    return { date: picked.date, count: Number(picked.transactions_count ?? 0), isToday: false, isLowerBound: false };
  }, [ dailyQuery.data, today ]);

  const dayTxsQuery = useDayTxs({ date: day?.date, count: day?.count ?? 0, isEnabled: day?.isToday === false });

  // the types are counted on the transactions of that day; if they cannot be collected, on the most recent transactions
  const dayTxs = day?.isToday ? today.items : (dayTxsQuery.data?.items ?? EMPTY_TXS);
  const sample = dayTxs.length > 0 ? dayTxs : (recentTxsQuery.data?.items ?? EMPTY_TXS);

  const segments = React.useMemo(() => {
    const counts = new Map<string, number>();
    sample.forEach((tx) => {
      const type = PRIORITY.find((item) => tx.transaction_types.includes(item)) ?? 'other';
      counts.set(type, (counts.get(type) ?? 0) + 1);
    });
    return CATEGORIES.map((category) => ({ ...category, value: counts.get(category.id) ?? 0 }));
  }, [ sample ]);

  const isLoading = dailyQuery.isPending || (dayTxsQuery.isLoading && sample.length === 0);

  if (dailyQuery.isError || (!dailyQuery.isPending && !day)) {
    return null;
  }

  const subtitle = (() => {
    if (!day) {
      return 'Latest day';
    }
    if (day.isToday) {
      return 'Today, updates live';
    }
    return `No transactions today yet: showing ${ dayjs(day.date).format('D MMM') }`;
  })();

  return (
    <ChartPanel
      title="Transaction types"
      subtitle={ subtitle }
      w="100%"
    >
      <DonutChart segments={ segments } total={ day?.count ?? 0 } totalLabel="transactions" isLoading={ isLoading }/>
    </ChartPanel>
  );
};

export default React.memo(TxTypesChart);
