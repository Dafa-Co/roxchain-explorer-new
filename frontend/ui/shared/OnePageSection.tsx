import { Box, HStack } from '@chakra-ui/react';
import React from 'react';

import { Heading } from 'toolkit/chakra/heading';
import ScrollTargetContext from 'ui/shared/pagination/ScrollTargetContext';
import ScopedRouter from 'ui/shared/ScopedRouter';

interface Props {
  // id of the tab the section used to be: its content loads only when "its" tab is the open one
  id: string;
  title: React.ReactNode;
  count?: number | null;
  // query params of the page that the content still needs (for example the hash)
  keepParams: Array<string>;
  children: React.ReactNode;
}

export const getSectionDomId = (id: string) => `page-section-${ id }`;

// RoxChain: one section of a page that used to be a set of tabs (address page, transaction page).
// Every section keeps its own page, filters and sub-tab (ScopedRouter) and scrolls to its own heading when its
// list is paged (ScrollTargetContext), so the sections do not get in each other's way.
const OnePageSection = ({ id, title, count, keepParams, children }: Props) => {
  const ref = React.useRef<HTMLElement>(null);
  const initialQuery = React.useMemo(() => ({ tab: id }), [ id ]);

  return (
    <Box as="section" ref={ ref } id={ getSectionDomId(id) } mt={{ base: 8, lg: 10 }} scrollMarginTop={ 4 }>
      <HStack gap={ 2 } mb={ 4 } alignItems="baseline">
        <Heading level="2">{ title }</Heading>
        { typeof count === 'number' && <Box color="text.secondary" textStyle={{ base: 'sm', lg: 'md' }}>{ count.toLocaleString() }</Box> }
      </HStack>
      <ScrollTargetContext.Provider value={ ref }>
        <ScopedRouter keepParams={ keepParams } initialQuery={ initialQuery }>
          { children }
        </ScopedRouter>
      </ScrollTargetContext.Provider>
    </Box>
  );
};

export default React.memo(OnePageSection);
