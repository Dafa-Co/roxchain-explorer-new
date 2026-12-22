import { Box, Flex, Grid } from '@chakra-ui/react';
import React from 'react';

import type { Block } from 'types/api/block';

import { Skeleton } from 'toolkit/chakra/skeleton';
import BlockEntity from 'ui/shared/entities/block/BlockEntity';
import HashStringShorten from 'ui/shared/HashStringShorten';
import IconSvg from 'ui/shared/IconSvg';
import TimeWithTooltip from 'ui/shared/time/TimeWithTooltip';

type Props = {
  block: Block;
  isLoading?: boolean;
  animation?: string;
};

// RoxChain: column layout shared by the rows and the header of the live block feed: block, hash, size.
// (The transactions count and the gas used are not shown in the feed.)
export const COLUMNS = {
  base: 'minmax(0, 1fr) auto',
  lg: 'minmax(0, 1fr) minmax(0, 1.2fr) 110px',
};

const LatestBlocksItem = ({ block, isLoading, animation }: Props) => {
  return (
    <Grid
      animation={ animation }
      templateColumns={ COLUMNS }
      columnGap={ 4 }
      alignItems="center"
      borderRadius="base"
      borderWidth="1px"
      borderColor="border.divider"
      bgColor={{ _light: 'gray.50', _dark: 'whiteAlpha.50' }}
      transitionProperty="border-color"
      transitionDuration="normal"
      _hover={{ borderColor: { _light: 'blue.200', _dark: 'whiteAlpha.400' } }}
      px={{ base: 3, lg: 4 }}
      py="10px"
      textStyle="sm"
    >
      <Flex alignItems="center" columnGap={ 3 } minW={ 0 }>
        <IconSvg
          name="rox_block"
          boxSize={ 9 }
          p={ 2 }
          borderRadius="base"
          flexShrink={ 0 }
          isLoading={ isLoading }
          color={{ _light: 'blue.600', _dark: 'blue.200' }}
          bgColor={ isLoading ? undefined : { _light: 'blue.50', _dark: 'whiteAlpha.100' } }
        />
        <Box minW={ 0 }>
          <BlockEntity
            isLoading={ isLoading }
            number={ block.height }
            noIcon
            textStyle="md"
            fontWeight={ 600 }
          />
          <TimeWithTooltip
            timestamp={ block.timestamp }
            enableIncrement={ !isLoading }
            timeFormat="relative"
            isLoading={ isLoading }
            color="text.secondary"
            display="block"
            textStyle="xs"
          />
        </Box>
      </Flex>

      <Skeleton loading={ isLoading } color="text.secondary" display={{ base: 'none', lg: 'block' }} w="fit-content">
        <HashStringShorten hash={ block.hash } type="long"/>
      </Skeleton>
      <Skeleton loading={ isLoading } color="text.secondary" display={{ base: 'block', lg: 'none' }} w="fit-content">
        <HashStringShorten hash={ block.hash }/>
      </Skeleton>

      <Skeleton loading={ isLoading } color="text.secondary" display={{ base: 'none', lg: 'block' }} justifySelf="end" whiteSpace="nowrap">
        <span>{ block.size?.toLocaleString() ?? '—' } bytes</span>
      </Skeleton>
    </Grid>
  );
};

export default LatestBlocksItem;
