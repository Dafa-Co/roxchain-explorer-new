import { Box, Grid, Text } from '@chakra-ui/react';
import React from 'react';

import type { TabItemRegular } from 'toolkit/components/AdaptiveTabs/types';

import { Skeleton } from 'toolkit/chakra/skeleton';
import ChartPanel from 'ui/home/charts/ChartPanel';
import * as DetailedInfo from 'ui/shared/DetailedInfo/DetailedInfo';
import OnePageSection from 'ui/shared/OnePageSection';

import AddressActivityChart from './AddressActivityChart';
import AddressCoinBalanceChart from './coinBalance/AddressCoinBalanceChart';
import { AddressTokenFilterProvider } from './tokenTransfers/AddressTokenFilterContext';
import AddressTokenTransfersTokenSelect from './tokenTransfers/AddressTokenTransfersTokenSelect';

interface Props {
  // what used to be the tabs of the address page
  tabs: Array<TabItemRegular>;
  hash: string;
  isLoading: boolean;
}

// the address hash is all that the parts need from the URL of the page
const KEEP_PARAMS = [ 'hash' ];
// parts that have their own place on the page
const DETAILS_ID = 'index';
const BALANCE_HISTORY_ID = 'coin_balance_history';
const TOKEN_TRANSFERS_ID = 'token_transfers';
// always shown, also when the address has no transactions yet
const ALWAYS_SHOWN_IDS = [ 'txs' ];

const getId = (tab: TabItemRegular) => Array.isArray(tab.id) ? tab.id[0] : tab.id;

// RoxChain: the address page as one page instead of tabs.
// At the top three boxes side by side: the overview (the details of the address and the token picker that filters
// the token transfers below), the activity donut chart and the balance chart. Under them every former tab as a
// section of its own (transactions, token transfers, tokens, internal transactions, ...; a section with a count is
// shown only when it has something). The list of balance changes is left out: it repeats the transactions,
// and the balance chart already shows how the balance moved.
const AddressOnePage = ({ tabs, hash, isLoading }: Props) => {
  const [ token, setToken ] = React.useState<string>();

  const details = tabs.find((tab) => getId(tab) === DETAILS_ID);
  const hasBalanceHistory = tabs.some((tab) => getId(tab) === BALANCE_HISTORY_ID);

  const sections = tabs.filter((tab) => {
    const id = getId(tab);
    if (id === DETAILS_ID || id === BALANCE_HISTORY_ID) {
      return false;
    }
    if (ALWAYS_SHOWN_IDS.includes(id)) {
      return true;
    }
    // a part that has a count is shown once the count is known and above zero
    return 'count' in tab ? Boolean(tab.count) : true;
  });
  const hasTokenTransfers = sections.some((tab) => getId(tab) === TOKEN_TRANSFERS_ID);

  const tokenFilter = React.useMemo(() => ({ token, setToken }), [ token ]);

  return (
    <AddressTokenFilterProvider value={ tokenFilter }>
      <Grid templateColumns={{ base: 'minmax(0, 1fr)', lg: 'repeat(3, minmax(0, 1fr))' }} gap={ 6 } alignItems="stretch">
        <ChartPanel title="Overview" subtitle="Balance and activity of the address" overflow="hidden">
          { /* the details without their own card: this box is the card */ }
          <DetailedInfo.LayoutContext.Provider value="plain">
            { details?.component }
          </DetailedInfo.LayoutContext.Provider>
          { hasTokenTransfers && !isLoading && (
            <Box mt={ 4 } pt={ 4 } borderTopWidth="1px" borderColor="border.divider" _empty={{ display: 'none' }}>
              <Text textStyle="sm" color="text.secondary" mb={ 2 }>Token transfers of</Text>
              <AddressTokenTransfersTokenSelect addressHash={ hash } value={ token } onChange={ setToken } w="100%"/>
            </Box>
          ) }
        </ChartPanel>

        <AddressActivityChart hash={ hash } isEnabled={ !isLoading }/>

        { hasBalanceHistory && (isLoading ? <Skeleton loading minH="300px" w="100%" borderRadius="lg"/> : (
          <AddressCoinBalanceChart
            addressHash={ hash }
            title="Balance"
            h="100%"
            minH="300px"
            padding={{ base: 4, xl: 5 }}
            borderColor="border.divider"
            bgColor="bg.card"
            boxShadow={{ _light: 'size.sm' }}
          />
        )) }
      </Grid>

      { sections.map((tab) => (
        <OnePageSection
          key={ getId(tab) }
          id={ getId(tab) }
          keepParams={ KEEP_PARAMS }
          title={ typeof tab.title === 'function' ? tab.title() : tab.title }
          count={ tab.count }
        >
          { tab.component }
        </OnePageSection>
      )) }
    </AddressTokenFilterProvider>
  );
};

export default React.memo(AddressOnePage);
