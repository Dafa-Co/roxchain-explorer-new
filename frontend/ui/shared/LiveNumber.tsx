import { chakra } from '@chakra-ui/react';
import React from 'react';

interface Props {
  value: number;
  className?: string;
}

// RoxChain: a number that updates live; every digit that changes rolls into place
const LiveNumber = ({ value, className }: Props) => {
  const text = value.toLocaleString();
  const chars = text.split('');

  return (
    <chakra.span className={ className } display="inline-flex" overflow="hidden" fontVariantNumeric="tabular-nums" aria-label={ text }>
      { chars.map((char, index) => {
        // position counted from the right, so a digit keeps its key when the number gets longer
        const position = chars.length - index;
        const isDigit = /\d/.test(char);
        return (
          <chakra.span
            key={ `${ position }-${ char }` }
            display="inline-block"
            animation={ isDigit ? 'digitRoll 350ms ease-out' : undefined }
            aria-hidden
          >
            { char }
          </chakra.span>
        );
      }) }
    </chakra.span>
  );
};

export default React.memo(chakra(LiveNumber));
