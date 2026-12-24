import type { GridProps, HTMLChakraProps } from '@chakra-ui/react';
import { Box, Flex, Grid, Text, VStack } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import React from 'react';

import type { CustomLinksGroup } from 'types/footerLinks';

import config from 'configs/app';
import type { ResourceError } from 'lib/api/resources';
import useFetch from 'lib/hooks/useFetch';
import { Link } from 'toolkit/chakra/link';
import { Skeleton } from 'toolkit/chakra/skeleton';
import { copy } from 'toolkit/utils/htmlEntities';
import IconSvg from 'ui/shared/IconSvg';
import { CONTENT_MAX_WIDTH } from 'ui/shared/layout/utils';
import NetworkLogo from 'ui/snippets/networkLogo/NetworkLogo';

import FooterLinkItem from './FooterLinkItem';

const MAX_LINKS_COLUMNS = 4;

const Footer = () => {

  const fetch = useFetch();

  const { isPlaceholderData, data: linksData } = useQuery<unknown, ResourceError<unknown>, Array<CustomLinksGroup>>({
    queryKey: [ 'footer-links' ],
    queryFn: async() => fetch(config.UI.footer.links || '', undefined, { resource: 'footer-links' }),
    enabled: Boolean(config.UI.footer.links),
    staleTime: Infinity,
    placeholderData: [],
  });

  const colNum = isPlaceholderData ? 1 : Math.min(linksData?.length || 1, MAX_LINKS_COLUMNS);

  const renderProjectInfo = React.useCallback((gridArea?: GridProps['gridArea']) => {
    return (
      <Box gridArea={ gridArea }>
        <NetworkLogo/>
        <Text mt={ 3 } fontSize="xs">
          { config.chain.name } explorer: inspect blocks, transactions, tokens, NFTs and accounts on { config.chain.name }.
        </Text>
        <Text mt={ 6 } textStyle="xs">
          Copyright { copy } RoxChain { (new Date()).getFullYear() }
        </Text>
      </Box>
    );
  }, []);

  // RoxChain is a product of Rox Custody: its logo is on the right side of the footer
  const renderParentCompany = (gridArea?: GridProps['gridArea']) => {
    return (
      <Flex
        gridArea={ gridArea }
        direction="column"
        alignItems={{ base: 'flex-start', lg: 'flex-end' }}
        rowGap={ 2 }
        mt={{ base: 8, lg: 0 }}
      >
        <Text textStyle="xs" color="text.secondary">{ config.chain.shortName || 'RoxChain' } is a product of</Text>
        <Link href="https://roxcustody.com" external noIcon variant="plain" aria-label="Rox Custody website">
          <IconSvg
            name="brands/rox_custody"
            w="129px"
            h="22px"
            color={{ _light: 'gray.400', _dark: 'gray.500' }}
            transitionProperty="color"
            transitionDuration="normal"
            _hover={{ color: 'text.secondary' }}
            aria-label="Rox Custody logo"
          />
        </Link>
      </Flex>
    );
  };

  const containerProps: HTMLChakraProps<'div'> = {
    as: 'footer',
    bgColor: 'bg.primary',
    borderTopWidth: '1px',
    borderTopColor: 'border.divider',
  };

  const contentProps: GridProps = {
    px: { base: 4, lg: config.UI.navigation.layout === 'horizontal' ? 4 : 12, '2xl': config.UI.navigation.layout === 'horizontal' ? 4 : 6 },
    py: { base: 4, lg: 8 },
    gridTemplateColumns: { base: '1fr', lg: 'minmax(auto, 470px) 1fr' },
    columnGap: { lg: '32px', xl: '100px' },
    maxW: `${ CONTENT_MAX_WIDTH }px`,
    m: '0 auto',
  };

  const renderRecaptcha = (gridArea?: GridProps['gridArea']) => {
    if (!config.services.reCaptchaV2.siteKey) {
      return <Box gridArea={ gridArea }/>;
    }

    return (
      <Box gridArea={ gridArea } textStyle="xs" mt={ 6 }>
        <span>This site is protected by reCAPTCHA and the Google </span>
        <Link href="https://policies.google.com/privacy" external noIcon>Privacy Policy</Link>
        <span> and </span>
        <Link href="https://policies.google.com/terms" external noIcon>Terms of Service</Link>
        <span> apply.</span>
      </Box>
    );
  };

  if (config.UI.footer.links) {
    return (
      <Box { ...containerProps }>
        <Grid { ...contentProps }>
          <div>
            { renderProjectInfo() }
            { renderRecaptcha() }
          </div>

          <Grid
            gap={{ base: 6, lg: colNum === MAX_LINKS_COLUMNS ? 2 : 8, xl: 12 }}
            gridTemplateColumns={{
              base: 'repeat(auto-fill, 160px)',
              lg: `repeat(${ colNum }, 135px)`,
              xl: `repeat(${ colNum }, 160px)`,
            }}
            justifyContent={{ lg: 'flex-end' }}
            mt={{ base: 8, lg: 0 }}
          >
            {
              (linksData || [])
                .slice(0, colNum)
                .map(linkGroup => (
                  <Box key={ linkGroup.title }>
                    <Skeleton fontWeight={ 500 } mb={ 3 } display="inline-block" loading={ isPlaceholderData }>{ linkGroup.title }</Skeleton>
                    <VStack gap={ 1 } alignItems="start">
                      { linkGroup.links.map(link => <FooterLinkItem { ...link } key={ link.text } isLoading={ isPlaceholderData }/>) }
                    </VStack>
                  </Box>
                ))
            }
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box { ...containerProps }>
      <Grid
        { ...contentProps }
        gridTemplateAreas={{
          lg: `
          "info links-top"
          "info links-bottom"
          "recaptcha links-bottom"
        `,
        }}
      >
        { renderProjectInfo({ lg: 'info' }) }
        { renderParentCompany({ lg: 'links-top' }) }
        { renderRecaptcha({ lg: 'recaptcha' }) }
      </Grid>
    </Box>
  );
};

export default React.memo(Footer);
