import { Box, Flex, Grid, Text, chakra } from '@chakra-ui/react';
import React from 'react';

import type { Transaction, TransactionType } from 'types/api/transaction';

import dayjs from 'lib/date/dayjs';
import { Skeleton } from 'toolkit/chakra/skeleton';
import LiveNumber from 'ui/shared/LiveNumber';

import useRecentTxs from '../useRecentTxs';
import useTodayTxs from '../useTodayTxs';
import ChartPanel from './ChartPanel';
import useDailyTxs from './useDailyTxs';
import useDayTxs from './useDayTxs';

const Circle = chakra('circle');

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const DONUT_SIZE = { base: '132px', xl: '168px' };
// the ring and the numbers move to their new values instead of being drawn again
const TRANSITION = 'stroke-dasharray 600ms ease, stroke-dashoffset 600ms ease';
const EMPTY_TXS: Array<Transaction> = [];

// the first matching type wins, same priority as the transaction type tag
const CATEGORIES: Array<{ id: TransactionType | 'other'; label: string; color: { _light: string; _dark: string } }> = [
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
    let offset = 0;
    return CATEGORIES.map((category) => {
      const share = sample.length > 0 ? (counts.get(category.id) ?? 0) / sample.length : 0;
      const length = share * CIRCUMFERENCE;
      const segment = { ...category, share, length, offset };
      offset += length;
      return segment;
    });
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
      <Flex alignItems="center" columnGap={{ base: 4, xl: 6 }} rowGap={ 4 } justifyContent="center" minH="208px">
        <Skeleton loading={ isLoading } boxSize={ DONUT_SIZE } borderRadius="full" flexShrink={ 0 } position="relative">
          <chakra.svg viewBox="0 0 100 100" boxSize={ DONUT_SIZE } transform="rotate(-90deg)">
            <Circle cx="50" cy="50" r={ RADIUS } fill="none" strokeWidth="12" stroke="progress.track"/>
            { /* every type always has its arc (an empty one has no length), so arcs are never added or removed */ }
            { segments.map((segment) => (
              <Circle
                key={ segment.id }
                cx="50"
                cy="50"
                r={ RADIUS }
                fill="none"
                strokeWidth="12"
                stroke={ segment.color }
                strokeDasharray={ `${ Math.max(0, segment.length - 1) } ${ CIRCUMFERENCE }` }
                strokeDashoffset={ -segment.offset }
                opacity={ segment.share > 0 ? 1 : 0 }
                transition={ TRANSITION }
              />
            )) }
          </chakra.svg>
          <Flex position="absolute" inset={ 0 } direction="column" alignItems="center" justifyContent="center">
            <Text textStyle="heading.lg" fontWeight={ 600 } color="heading">
              <LiveNumber value={ day?.count ?? 0 }/>
            </Text>
            <Text textStyle="xs" color="text.secondary">transactions</Text>
          </Flex>
        </Skeleton>
        <Grid templateColumns="auto minmax(0, 1fr) auto" columnGap={ 2 } rowGap={ 3 } alignItems="center" textStyle="sm" flex="1 1 0" minW={ 0 }>
          { segments.filter((segment) => segment.share > 0).map((segment) => (
            <React.Fragment key={ segment.id }>
              <Box boxSize="10px" borderRadius="sm" bgColor={ segment.color }/>
              <Text truncate>{ segment.label }</Text>
              <Text fontWeight={ 600 } textAlign="right" fontVariantNumeric="tabular-nums">{ Math.round(segment.share * 100) }%</Text>
            </React.Fragment>
          )) }
        </Grid>
      </Flex>
    </ChartPanel>
  );
};

export default React.memo(TxTypesChart);
