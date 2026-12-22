import { Box, Flex, chakra } from '@chakra-ui/react';
import React from 'react';

interface Props {
  className?: string;
  label?: string;
}

// RoxChain: "Live" marker with a pulsing dot, shown next to data that updates through the socket
const LiveBadge = ({ className, label = 'Live' }: Props) => {
  return (
    <Flex
      className={ className }
      alignItems="center"
      columnGap="6px"
      px={ 2 }
      py="2px"
      borderRadius="full"
      bgColor={{ _light: 'green.50', _dark: 'whiteAlpha.100' }}
      color={{ _light: 'green.600', _dark: 'green.300' }}
      fontSize="11px"
      lineHeight="16px"
      fontWeight={ 600 }
      letterSpacing="0.06em"
      textTransform="uppercase"
      flexShrink={ 0 }
    >
      <Box position="relative" boxSize="6px" borderRadius="full" bgColor="currentColor">
        <Box position="absolute" inset={ 0 } borderRadius="full" bgColor="currentColor" animation="livePulse 1.4s ease-out infinite"/>
      </Box>
      { label }
    </Flex>
  );
};

export default React.memo(chakra(LiveBadge));
