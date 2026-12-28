import { HStack, Box } from '@chakra-ui/react';
import React from 'react';

type Props = {
  renderSearchBar?: () => React.ReactNode;
};

const HeaderDesktop = ({ renderSearchBar }: Props) => {

  // RoxChain: the search field is in the header, except on pages that bring their own
  if (!renderSearchBar) {
    return null;
  }

  const searchBar = renderSearchBar();

  return (
    <HStack
      as="header"
      display={{ base: 'none', lg: 'flex' }}
      width="100%"
      alignItems="center"
      justifyContent="center"
      gap={ 6 }
    >
      <Box width="100%">
        { searchBar }
      </Box>
    </HStack>
  );
};

export default React.memo(HeaderDesktop);
