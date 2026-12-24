import { chakra, Box, Grid, HStack } from '@chakra-ui/react';
import { useQueryClient } from '@tanstack/react-query';
import React from 'react';

import type { SocketMessage } from 'lib/socket/types';
import type { Block } from 'types/api/block';

import { route } from 'nextjs-routes';

import useApiQuery, { getResourceKey } from 'lib/api/useApiQuery';
import useInitialList from 'lib/hooks/useInitialList';
import useIsMobile from 'lib/hooks/useIsMobile';
import useSocketChannel from 'lib/socket/useSocketChannel';
import useSocketMessage from 'lib/socket/useSocketMessage';
import { BLOCK } from 'stubs/block';
import { HOMEPAGE_STATS } from 'stubs/stats';
import { Heading } from 'toolkit/chakra/heading';
import { Link } from 'toolkit/chakra/link';
import FallbackRpcIcon from 'ui/shared/fallbacks/FallbackRpcIcon';
import LiveBadge from 'ui/shared/LiveBadge';
import VirtualList from 'ui/shared/VirtualList';

import LatestBlocksDegraded from './fallbacks/LatestBlocksDegraded';
import { useHomeRpcDataContext } from './fallbacks/rpcDataContext';
import LatestBlocksItem, { COLUMNS } from './LatestBlocksItem';

// RoxChain: the feed keeps this many blocks; the list scrolls and renders only the rows in view (virtual scrolling)
const BLOCKS_BUFFER = 50;
// height of one row in px: the block (61) and the gap under it (8)
const ROW_HEIGHT = 69;
const ROW_GAP = 8;
// a block that arrives slides in when it is among the first rows
const ANIMATED_ROWS = 2;

const LatestBlocks = () => {
  const isMobile = useIsMobile();
  // RoxChain: the block feed is the main panel of the home page; this is the number of rows in view
  const blocksMaxCount = isMobile ? 5 : 8;
  const { data, isPlaceholderData, isError } = useApiQuery('general:homepage_blocks', {
    queryOptions: {
      placeholderData: Array(blocksMaxCount).fill(BLOCK),
    },
  });
  // RoxChain: the home page endpoint returns only a few blocks, so the feed is filled up from the blocks list;
  // new blocks then arrive through the socket
  const seedQuery = useApiQuery('general:blocks', {
    queryParams: { type: 'block' },
    queryOptions: { refetchOnMount: false },
  });
  const blocks = React.useMemo(() => {
    if (isPlaceholderData) {
      return data ?? [];
    }
    const byHeight = new Map<number, Block>();
    [ ...(seedQuery.data?.items ?? []), ...(data ?? []) ].forEach((block) => byHeight.set(block.height, block));
    return [ ...byHeight.values() ].sort((b1, b2) => b2.height - b1.height).slice(0, BLOCKS_BUFFER);
  }, [ data, isPlaceholderData, seedQuery.data ]);

  const initialList = useInitialList({
    data: blocks,
    idFn: (block) => block.height,
    enabled: !isPlaceholderData && !seedQuery.isPending,
  });

  const queryClient = useQueryClient();
  const statsQueryResult = useApiQuery('general:stats', {
    queryOptions: {
      refetchOnMount: false,
      placeholderData: HOMEPAGE_STATS,
    },
  });

  const rpcDataContext = useHomeRpcDataContext();
  const isRpcData = rpcDataContext.isEnabled && !rpcDataContext.isLoading && !rpcDataContext.isError && rpcDataContext.subscriptions.includes('latest-blocks');

  const handleNewBlockMessage: SocketMessage.NewBlock['handler'] = React.useCallback((payload) => {
    queryClient.setQueryData(getResourceKey('general:homepage_blocks'), (prevData: Array<Block> | undefined) => {

      const newData = prevData ? [ ...prevData ] : [];

      if (newData.some((block => block.height === payload.block.height))) {
        return newData;
      }

      return [ payload.block, ...newData ].sort((b1, b2) => b2.height - b1.height).slice(0, BLOCKS_BUFFER);
    });
  }, [ queryClient ]);

  const channel = useSocketChannel({
    topic: 'blocks:new_block',
    isDisabled: isPlaceholderData || isError,
  });
  useSocketMessage({
    channel,
    event: 'new_block',
    handler: handleNewBlockMessage,
  });

  const getKey = React.useCallback((block: Block, index: number) => isPlaceholderData ? `placeholder_${ index }` : block.height, [ isPlaceholderData ]);

  const renderItem = React.useCallback((block: Block, index: number) => (
    <LatestBlocksItem
      block={ block }
      isLoading={ isPlaceholderData }
      animation={ index < ANIMATED_ROWS && initialList.isNew(block) && initialList.list.length > 0 ?
        'blockIn 450ms cubic-bezier(0.2, 0.8, 0.2, 1)' :
        undefined }
    />
  ), [ initialList, isPlaceholderData ]);

  const content = (() => {
    if (isError) {
      return <LatestBlocksDegraded maxNum={ blocksMaxCount }/>;
    }
    if (blocks.length > 0) {
      return (
        <>
          <Grid
            display={{ base: 'none', lg: 'grid' }}
            templateColumns={ COLUMNS }
            columnGap={ 4 }
            px={ 4 }
            mb={ 2 }
            fontSize="11px"
            lineHeight="16px"
            fontWeight={ 600 }
            letterSpacing="0.06em"
            textTransform="uppercase"
            color="text.secondary"
          >
            <span>Block</span>
            <span>Hash</span>
            <Box textAlign="right">Size</Box>
          </Grid>
          <VirtualList
            items={ blocks }
            rowHeight={ ROW_HEIGHT }
            height={ blocksMaxCount * ROW_HEIGHT - ROW_GAP }
            getKey={ getKey }
            renderItem={ renderItem }
          />
        </>
      );
    }
    return <Box textStyle="sm">No latest blocks found.</Box>;
  })();

  return (
    <Box
      w="100%"
      minW={ 0 }
      borderWidth="1px"
      borderColor="border.divider"
      borderRadius="lg"
      bgColor="bg.card"
      boxShadow={{ _light: 'size.sm' }}
      p={{ base: 4, xl: 5 }}
    >
      <HStack alignItems="center" gap={ 3 }>
        <Heading level="3">Latest blocks</Heading>
        { !isError && <LiveBadge/> }
        { isRpcData && <FallbackRpcIcon/> }
        <Link textStyle="sm" href={ route({ pathname: '/blocks' }) } loading={ isPlaceholderData } ml="auto">View all blocks</Link>
      </HStack>
      { statsQueryResult.data?.celo && (
        <Box whiteSpace="pre-wrap" textStyle="sm" mt={ 2 }>
          <span>Current epoch: </span>
          <chakra.span fontWeight={ 700 }>#{ statsQueryResult.data.celo.epoch_number }</chakra.span>
        </Box>
      ) }
      <Box mt={ 4 }>
        { content }
      </Box>
    </Box>
  );
};

export default LatestBlocks;
