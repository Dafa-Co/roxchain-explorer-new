import type { BoxProps } from '@chakra-ui/react';
import { Box, Flex, Text } from '@chakra-ui/react';
import React from 'react';

import { Heading } from 'toolkit/chakra/heading';
import { Skeleton } from 'toolkit/chakra/skeleton';

interface Props extends Omit<BoxProps, 'title'> {
  title: string;
  subtitle: string;
  summary?: React.ReactNode;
  isLoading?: boolean;
  children: React.ReactNode;
}

// RoxChain home page: bordered panel with a heading, used by the charts
const ChartPanel = ({ title, subtitle, summary, isLoading, children, ...rest }: Props) => {
  return (
    <Box
      borderWidth="1px"
      borderColor="border.divider"
      borderRadius="lg"
      bgColor="bg.card"
      boxShadow={{ _light: 'size.sm' }}
      p={{ base: 4, xl: 5 }}
      minW={ 0 }
      { ...rest }
    >
      <Flex alignItems="flex-start" justifyContent="space-between" columnGap={ 4 } mb={ 5 }>
        <Box>
          <Heading level="3">{ title }</Heading>
          <Text textStyle="xs" color="text.secondary" mt={ 1 }>{ subtitle }</Text>
        </Box>
        { summary && (
          <Skeleton loading={ isLoading } textStyle="sm" fontWeight={ 600 } whiteSpace="nowrap" mt="2px">
            <span>{ summary }</span>
          </Skeleton>
        ) }
      </Flex>
      { children }
    </Box>
  );
};

export default React.memo(ChartPanel);
