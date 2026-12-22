import { Box, Flex, Grid, Text, chakra } from '@chakra-ui/react';
import React from 'react';

import { Skeleton } from 'toolkit/chakra/skeleton';
import LiveNumber from 'ui/shared/LiveNumber';

const Circle = chakra('circle');

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SIZE = { base: '132px', xl: '168px' };
// the ring moves to its new shape instead of being drawn again
const TRANSITION = 'stroke-dasharray 600ms ease, stroke-dashoffset 600ms ease';

export interface DonutSegment {
  id: string;
  label: string;
  color: { _light: string; _dark: string };
  value: number;
}

interface Props {
  // every possible segment, also the empty ones: arcs are then never added or removed, only resized
  segments: Array<DonutSegment>;
  // number in the middle
  total: number;
  totalLabel: string;
  isLoading?: boolean;
}

// RoxChain: donut chart with a number in the middle and a legend with percentages
const DonutChart = ({ segments, total, totalLabel, isLoading }: Props) => {
  const arcs = React.useMemo(() => {
    const sum = segments.reduce((result, segment) => result + segment.value, 0);
    let offset = 0;
    return segments.map((segment) => {
      const share = sum > 0 ? segment.value / sum : 0;
      const length = share * CIRCUMFERENCE;
      const arc = { ...segment, share, length, offset };
      offset += length;
      return arc;
    });
  }, [ segments ]);

  return (
    <Flex alignItems="center" columnGap={{ base: 4, xl: 6 }} rowGap={ 4 } justifyContent="center" minH="208px">
      <Skeleton loading={ isLoading } boxSize={ SIZE } borderRadius="full" flexShrink={ 0 } position="relative">
        <chakra.svg viewBox="0 0 100 100" boxSize={ SIZE } transform="rotate(-90deg)">
          <Circle cx="50" cy="50" r={ RADIUS } fill="none" strokeWidth="12" stroke="progress.track"/>
          { arcs.map((arc) => (
            <Circle
              key={ arc.id }
              cx="50"
              cy="50"
              r={ RADIUS }
              fill="none"
              strokeWidth="12"
              stroke={ arc.color }
              strokeDasharray={ `${ Math.max(0, arc.length - 1) } ${ CIRCUMFERENCE }` }
              strokeDashoffset={ -arc.offset }
              opacity={ arc.share > 0 ? 1 : 0 }
              transition={ TRANSITION }
            />
          )) }
        </chakra.svg>
        <Flex position="absolute" inset={ 0 } direction="column" alignItems="center" justifyContent="center">
          <Text textStyle="heading.lg" fontWeight={ 600 } color="heading">
            <LiveNumber value={ total }/>
          </Text>
          <Text textStyle="xs" color="text.secondary">{ totalLabel }</Text>
        </Flex>
      </Skeleton>
      <Grid templateColumns="auto minmax(0, 1fr) auto" columnGap={ 2 } rowGap={ 3 } alignItems="center" textStyle="sm" flex="1 1 0" minW={ 0 }>
        { arcs.filter((arc) => arc.share > 0).map((arc) => (
          <React.Fragment key={ arc.id }>
            <Box boxSize="10px" borderRadius="sm" bgColor={ arc.color }/>
            <Text truncate>{ arc.label }</Text>
            <Text fontWeight={ 600 } textAlign="right" fontVariantNumeric="tabular-nums">{ Math.round(arc.share * 100) }%</Text>
          </React.Fragment>
        )) }
      </Grid>
    </Flex>
  );
};

export default React.memo(DonutChart);
