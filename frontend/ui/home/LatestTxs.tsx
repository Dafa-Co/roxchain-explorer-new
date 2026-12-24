import { Box, Text } from '@chakra-ui/react';
import { useQueryClient } from '@tanstack/react-query';
import React from 'react';

import type { Transaction } from 'types/api/transaction';

import { AddressHighlightProvider } from 'lib/contexts/addressHighlight';
import useInitialList from 'lib/hooks/useInitialList';
import useIsMobile from 'lib/hooks/useIsMobile';
import { TX } from 'stubs/tx';
import VirtualList from 'ui/shared/VirtualList';
import useNewTxsSocket from 'ui/txs/socket/useTxsSocketTypeAll';

import { DAY_TXS_QUERY_KEY } from './charts/useDayTxs';
import LatestTxsDegraded from './fallbacks/LatestTxsDegraded';
import LatestTxsItemMobile from './LatestTxsItemMobile';
import useRecentTxs from './useRecentTxs';

// height of one transaction in the list, px
const ROW_HEIGHT = 142;
// height of the list: the same as the block feed next to it
const LIST_HEIGHT = { mobile: 2 * ROW_HEIGHT, desktop: 544 };
const PLACEHOLDER_COUNT = 4;
const PLACEHOLDER_TXS: Array<Transaction> = Array(PLACEHOLDER_COUNT).fill(TX);
const EMPTY_TXS: Array<Transaction> = [];
// a transaction that arrives slides in when it is among the first rows
const ANIMATED_ROWS = 2;

const getHash = (tx: Transaction) => tx.hash;

// RoxChain: the latest transactions in a scrollable list (virtual scrolling: only the rows in view are rendered).
// New transactions are put into the list as they arrive, there is no "N more transactions" notice to click:
// the list is read again every 10 seconds, and right away when the socket reports a new transaction.
const LatestTxs = () => {
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();

  const { data, isPending, isError } = useRecentTxs();
  const txs = data?.items ?? EMPTY_TXS;

  const { num } = useNewTxsSocket({ type: 'txs_home', isLoading: isPending });

  // a new transaction: update the list, today's transactions (charts) and the totals right away
  React.useEffect(() => {
    if (!num) {
      return;
    }
    queryClient.invalidateQueries({ queryKey: [ 'general:txs_validated' ] });
    queryClient.invalidateQueries({ queryKey: DAY_TXS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: [ 'general:stats' ] });
  }, [ num, queryClient ]);

  const initialList = useInitialList({
    data: txs,
    idFn: getHash,
    enabled: !isPending,
  });

  const renderItem = React.useCallback((tx: Transaction, index: number) => (
    <Box animation={ !isPending && index < ANIMATED_ROWS && initialList.list.length > 0 && initialList.isNew(tx) ? 'blockIn 450ms ease-out' : undefined }>
      <LatestTxsItemMobile tx={ tx } isLoading={ isPending } isAlwaysVisible/>
    </Box>
  ), [ initialList, isPending ]);

  const getKey = React.useCallback((tx: Transaction, index: number) => isPending ? index : tx.hash, [ isPending ]);

  if (isError) {
    return <LatestTxsDegraded maxNum={ PLACEHOLDER_COUNT }/>;
  }

  if (!isPending && txs.length === 0) {
    return <Text color="text.secondary" textStyle="sm">No transactions yet.</Text>;
  }

  return (
    <AddressHighlightProvider>
      <Box textStyle="sm">
        <VirtualList
          items={ isPending ? PLACEHOLDER_TXS : txs }
          rowHeight={ ROW_HEIGHT }
          height={ isMobile ? LIST_HEIGHT.mobile : LIST_HEIGHT.desktop }
          getKey={ getKey }
          renderItem={ renderItem }
        />
      </Box>
    </AddressHighlightProvider>
  );
};

export default LatestTxs;
