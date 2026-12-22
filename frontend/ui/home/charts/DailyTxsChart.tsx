import { Box, Flex, Text } from '@chakra-ui/react';
import React from 'react';

import dayjs from 'lib/date/dayjs';
import { Skeleton } from 'toolkit/chakra/skeleton';
import { Tooltip } from 'toolkit/chakra/tooltip';

import useTodayTxs from '../useTodayTxs';
import ChartPanel from './ChartPanel';
import useDailyTxs from './useDailyTxs';

const DAYS = 14;
const CHART_HEIGHT = 180;

// RoxChain home page: bar chart of the transactions per day. The last bar is today: it is counted live
// from today's transactions, the days before it come from the daily statistics.
const DailyTxsChart = () => {
  const { data, isPending, isError } = useDailyTxs();
  const today = useTodayTxs();

  const items = React.useMemo(() => {
    const days = [ ...(data?.chart_data ?? []) ].sort((a, b) => a.date.localeCompare(b.date));
    const statsToday = Number(days.find((item) => item.date === today.date)?.transactions_count ?? 0);

    return [
      ...days
        .filter((item) => item.date < today.date)
        .slice(-(DAYS - 1))
        .map((item) => ({ date: item.date, value: Number(item.transactions_count ?? 0), isToday: false, isLowerBound: false })),
      { date: today.date, value: Math.max(today.count, statsToday), isToday: true, isLowerBound: !today.isComplete && today.count >= statsToday },
    ];
  }, [ data, today ]);

  if (isError) {
    return null;
  }

  const max = Math.max(1, ...items.map((item) => item.value));
  const total = items.reduce((result, item) => result + item.value, 0);

  return (
    <ChartPanel
      title="Daily transactions"
      subtitle={ `Last ${ DAYS } days, today updates live` }
      summary={ `${ total.toLocaleString() } transactions` }
      isLoading={ isPending }
      w="100%"
    >
      { isPending ? <Skeleton loading h={ `${ CHART_HEIGHT + 28 }px` } w="100%" borderRadius="base"/> : (
        <Flex alignItems="flex-end" columnGap={{ base: 1, lg: 2 }} h={ `${ CHART_HEIGHT + 28 }px` }>
          { items.map((item, index) => {
            const height = Math.max(3, Math.round(item.value / max * (CHART_HEIGHT - 20)));
            const date = dayjs(item.date);
            const valueText = `${ item.value.toLocaleString() }${ item.isLowerBound ? '+' : '' }`;
            const hasValue = item.value > 0;
            return (
              <Tooltip
                key={ item.date }
                content={ `${ item.isToday ? 'Today' : date.format('MMM D, YYYY') }: ${ valueText } transactions` }
              >
                <Flex direction="column" alignItems="center" justifyContent="flex-end" flex="1 1 0" minW={ 0 } h="100%" cursor="default" className="group">
                  <Text
                    textStyle="xs"
                    fontWeight={ item.isToday ? 700 : 500 }
                    color={ item.isToday ? 'text.primary' : 'text.secondary' }
                    mb={ 1 }
                    display={{ base: 'none', lg: 'block' }}
                  >
                    { hasValue ? valueText : '' }
                  </Text>
                  <Box
                    w="100%"
                    maxW="44px"
                    h={ `${ height }px` }
                    borderTopRadius="sm"
                    bgColor={ (() => {
                      if (!hasValue) {
                        return 'progress.track';
                      }
                      return item.isToday ? { _light: 'blue.800', _dark: 'blue.200' } : { _light: 'blue.500', _dark: 'blue.400' };
                    })() }
                    transformOrigin="bottom"
                    animation={ `barGrow 600ms cubic-bezier(0.2, 0.8, 0.2, 1) ${ index * 30 }ms backwards` }
                    transitionProperty="background-color, height"
                    transitionDuration="slow"
                    _groupHover={ hasValue ? { bgColor: { _light: 'blue.700', _dark: 'blue.300' } } : undefined }
                  />
                  <Text
                    textStyle="xs"
                    color={ item.isToday ? 'text.primary' : 'text.secondary' }
                    fontWeight={ item.isToday ? 600 : 400 }
                    mt={ 2 }
                    h="16px"
                    whiteSpace="nowrap"
                    visibility={{ base: index % 2 === (items.length - 1) % 2 ? 'visible' : 'hidden', xl: 'visible' }}
                  >
                    { item.isToday ? 'Today' : date.format('D MMM') }
                  </Text>
                </Flex>
              </Tooltip>
            );
          }) }
        </Flex>
      ) }
    </ChartPanel>
  );
};

export default React.memo(DailyTxsChart);
