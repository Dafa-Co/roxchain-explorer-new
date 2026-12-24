import { Box, chakra, Flex, HStack, Separator } from '@chakra-ui/react';
import { useRouter } from 'next/router';
import React from 'react';

import type { NavItem } from 'types/client/navigation';

import config from 'configs/app';
import useNavItems, { isGroupItem } from 'lib/hooks/useNavItems';
import RewardsButton from 'ui/rewards/RewardsButton';
import { CONTENT_MAX_WIDTH } from 'ui/shared/layout/utils';
import NetworkLogo from 'ui/snippets/networkLogo/NetworkLogo';
import SearchBar from 'ui/snippets/searchBar/SearchBarDesktop';
import Settings from 'ui/snippets/topBar/settings/Settings';
import UserProfileDesktop from 'ui/snippets/user/UserProfileDesktop';

import NavigationPromoBanner from '../promoBanner/NavigationPromoBanner';
import RollupStageBadge from '../RollupStageBadge';
import TestnetBadge from '../TestnetBadge';
import NavLink from './NavLink';

// RoxChain: the explorer has no side menu. One header carries the logo, the page links, the search and the settings.
// Which pages are linked is set with NEXT_PUBLIC_NAVIGATION_HIDDEN_PAGES (see useNavItems).
// pages that have their own search field in the content
const PAGES_WITH_OWN_SEARCH = [ '/', '/search-results' ];

const NavigationDesktop = () => {
  const { mainNavItems } = useNavItems();
  const router = useRouter();

  const links = React.useMemo(() => {
    return mainNavItems.flatMap((item): Array<NavItem> => isGroupItem(item) ? item.subItems.flat() : [ item ]);
  }, [ mainNavItems ]);

  const hasSearch = !PAGES_WITH_OWN_SEARCH.includes(router.pathname);

  return (
    <Box
      display={{ base: 'none', lg: 'block' }}
      borderColor="border.divider"
      borderBottomWidth="1px"
      bgColor="bg.primary"
    >
      <Flex
        alignItems="center"
        columnGap={{ lg: 6, xl: 8 }}
        px={ 4 }
        h="64px"
        maxW={ `${ CONTENT_MAX_WIDTH }px` }
        m="0 auto"
      >
        <NetworkLogo flexShrink={ 0 }/>
        <RollupStageBadge/>
        <chakra.nav flexShrink={ 0 }>
          <Flex as="ul" columnGap={ 1 } alignItems="center">
            { links.map((item) => <NavLink key={ item.text } item={ item } noIcon px={ 3 } py={ 2 } w="fit-content"/>) }
          </Flex>
        </chakra.nav>
        <Box flexGrow={ 1 } minW={ 0 } maxW="560px" ml="auto">
          { hasSearch && <SearchBar/> }
        </Box>
        <HStack gap={ 3 } flexShrink={ 0 } separator={ <Separator orientation="vertical" h={ 4 }/> }>
          { config.chain.isTestnet && <TestnetBadge/> }
          <Settings/>
        </HStack>
        <Flex gap={ 2 } flexShrink={ 0 } _empty={{ display: 'none' }}>
          <NavigationPromoBanner/>
          { config.features.rewards.isEnabled && <RewardsButton size="sm"/> }
          <UserProfileDesktop buttonSize="sm"/>
        </Flex>
      </Flex>
    </Box>
  );
};

export default React.memo(NavigationDesktop);
