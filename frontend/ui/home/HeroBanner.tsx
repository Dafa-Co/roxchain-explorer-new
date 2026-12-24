// we use custom heading size for hero banner
// eslint-disable-next-line no-restricted-imports
import { Box, Flex, Heading } from '@chakra-ui/react';
import React from 'react';

import config from 'configs/app';
import RewardsButton from 'ui/rewards/RewardsButton';
import SearchBar from 'ui/snippets/searchBar/SearchBarDesktop';
import SearchBarMobile from 'ui/snippets/searchBar/SearchBarMobile';
import UserProfileDesktop from 'ui/snippets/user/UserProfileDesktop';

// RoxChain: navy-to-blue brand gradient with a soft glow and a faint grid
export const BACKGROUND_DEFAULT = [
  'radial-gradient(60% 120% at 100% 0%, rgba(122, 155, 233, 0.45) 0%, rgba(122, 155, 233, 0) 60%)',
  'linear-gradient(120deg, #0C2354 0%, #103070 45%, #2F5BC4 100%)',
].join(', ');
const GRID_OVERLAY = [
  'linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px)',
  'linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px)',
].join(', ');
const HERO_SUBTITLE = 'Search transactions, blocks, tokens, NFTs and addresses on the RoxChain network.';
const TEXT_COLOR_DEFAULT = 'white';
const BORDER_DEFAULT = 'none';

const HeroBanner = () => {

  const background = {
    _light:
      config.UI.homepage.heroBanner?.background?.[0] ||
      BACKGROUND_DEFAULT,
    _dark:
      config.UI.homepage.heroBanner?.background?.[1] ||
      config.UI.homepage.heroBanner?.background?.[0] ||
      BACKGROUND_DEFAULT,
  };

  const textColor = {
    _light:
      // light mode
      config.UI.homepage.heroBanner?.text_color?.[0] ||
      TEXT_COLOR_DEFAULT,
    // dark mode
    _dark:
      config.UI.homepage.heroBanner?.text_color?.[1] ||
      config.UI.homepage.heroBanner?.text_color?.[0] ||
      TEXT_COLOR_DEFAULT,
  };

  const border = {
    _light:
      config.UI.homepage.heroBanner?.border?.[0] || BORDER_DEFAULT,
    _dark:
      config.UI.homepage.heroBanner?.border?.[1] || config.UI.homepage.heroBanner?.border?.[0] || BORDER_DEFAULT,
  };

  return (
    <Flex
      w="100%"
      background={ background }
      border={ border }
      borderRadius="lg"
      px={{ base: 4, lg: 4 }}
      py={{ base: 5, lg: 9 }}
      columnGap={ 8 }
      alignItems="center"
      position="relative"
      overflow="hidden"
      _before={{
        content: '""',
        position: 'absolute',
        inset: 0,
        backgroundImage: GRID_OVERLAY,
        backgroundSize: '40px 40px',
        maskImage: 'linear-gradient(90deg, transparent 30%, black 100%)',
        pointerEvents: 'none',
      }}
    >
      <Box flexGrow={ 1 } position="relative" minW={ 0 }>
        <Flex mb={{ base: 1, lg: 2 }} justifyContent="space-between" alignItems="center" columnGap={ 2 }>
          <Heading
            as="h1"
            fontSize={{ base: '22px', lg: '36px' }}
            lineHeight={{ base: '28px', lg: '44px' }}
            fontWeight={ 600 }
            letterSpacing="-0.02em"
            color={ textColor }
          >
            {
              config.UI.homepage.heroTitle ||
              (config.meta.seo.enhancedDataEnabled ?
                `${ config.chain.name } blockchain explorer` :
                `${ config.chain.name } explorer`)
            }
          </Heading>
          { config.UI.navigation.layout === 'vertical' && (
            <Box display={{ base: 'none', lg: 'flex' }} gap={ 2 }>
              { config.features.rewards.isEnabled && <RewardsButton variant="hero"/> }
              <UserProfileDesktop buttonVariant="hero"/>
            </Box>
          ) }
        </Flex>
        <Box color={ textColor } opacity={ 0.75 } textStyle={{ base: 'sm', lg: 'md' }} mb={{ base: 4, lg: 6 }}>
          { HERO_SUBTITLE }
        </Box>
        <Box display={{ base: 'flex', lg: 'none' }}>
          <SearchBarMobile isHeroBanner/>
        </Box>
        <Box display={{ base: 'none', lg: 'flex' }}>
          <SearchBar isHeroBanner/>
        </Box>
      </Box>
    </Flex>
  );
};

export default React.memo(HeroBanner);
