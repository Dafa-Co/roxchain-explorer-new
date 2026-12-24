import { Box, Flex } from '@chakra-ui/react';
import React from 'react';

import config from 'configs/app';
import useIsMobile from 'lib/hooks/useIsMobile';
import DailyTxsChart from 'ui/home/charts/DailyTxsChart';
import TxTypesChart from 'ui/home/charts/TxTypesChart';
import { HomeRpcDataContextProvider } from 'ui/home/fallbacks/rpcDataContext';
import HeroBanner from 'ui/home/HeroBanner';
import Highlights from 'ui/home/Highlights';
import ChainIndicators from 'ui/home/indicators/ChainIndicators';
import LatestArbitrumL2Batches from 'ui/home/latestBatches/LatestArbitrumL2Batches';
import LatestZkEvmL2Batches from 'ui/home/latestBatches/LatestZkEvmL2Batches';
import LatestBlocks from 'ui/home/LatestBlocks';
import Stats from 'ui/home/Stats';
import Transactions from 'ui/home/Transactions';

const rollupFeature = config.features.rollup;

const Home = () => {
  const isMobile = useIsMobile();

  const leftWidget = (() => {
    if (rollupFeature.isEnabled && !rollupFeature.homepage.showLatestBlocks) {
      switch (rollupFeature.type) {
        case 'zkEvm':
          return <LatestZkEvmL2Batches/>;
        case 'arbitrum':
          return <LatestArbitrumL2Batches/>;
      }
    }

    return <LatestBlocks/>;
  })();

  return (
    <HomeRpcDataContextProvider>
      <Box as="main">
        <HeroBanner/>
        <Flex flexDir={{ base: 'column', lg: 'row' }} columnGap={ 3 } rowGap={ 2 } mt={{ base: 3, lg: 4 }} _empty={{ mt: 0 }}>
          <Stats/>
          <ChainIndicators/>
        </Flex>
        { !isMobile && config.UI.homepage.highlights && <Highlights mt={ 3 }/> }
        { /* RoxChain: two columns. Left: the live block feed, then the daily transactions chart.
            Right: the transaction types chart, then the latest transactions. */ }
        <Flex mt={ 6 } direction={{ base: 'column', lg: 'row' }} columnGap={ 6 } rowGap={ 6 } alignItems="flex-start">
          <Flex direction="column" rowGap={ 6 } flexGrow={ 1 } minW={ 0 } w={{ base: '100%', lg: 'auto' }}>
            { leftWidget }
            <DailyTxsChart/>
          </Flex>
          <Flex direction="column" rowGap={ 6 } w={{ base: '100%', lg: '380px', xl: '440px' }} flexShrink={ 0 }>
            <TxTypesChart/>
            <Box
              borderWidth="1px"
              borderColor="border.divider"
              borderRadius="lg"
              bgColor="bg.card"
              boxShadow={{ _light: 'size.sm' }}
              p={{ base: 4, xl: 5 }}
            >
              <Transactions/>
            </Box>
          </Flex>
        </Flex>
      </Box>
    </HomeRpcDataContextProvider>
  );
};

export default Home;
