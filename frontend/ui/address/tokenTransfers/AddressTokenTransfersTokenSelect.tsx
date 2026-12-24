import type { BoxProps } from '@chakra-ui/react';
import { createListCollection } from '@chakra-ui/react';
import React from 'react';

import type { TokenInfo } from 'types/api/token';

import useApiQuery from 'lib/api/useApiQuery';
import type { SelectOption } from 'toolkit/chakra/select';
import { Select } from 'toolkit/chakra/select';

const ALL_TOKENS = 'all';

interface Props {
  addressHash: string;
  // address of the selected token, undefined for all tokens
  value: string | undefined;
  onChange: (tokenHash: string | undefined) => void;
  w?: BoxProps['w'];
}

const getLabel = (token: Pick<TokenInfo, 'name' | 'symbol' | 'address_hash'>) => {
  if (token.name && token.symbol) {
    return `${ token.name } (${ token.symbol })`;
  }
  return token.name || token.symbol || token.address_hash;
};

// RoxChain address page: picks the token whose transfers are listed. "All tokens" by default; the list has
// the tokens the address holds and the tokens of its latest transfers (it may not hold those anymore).
// Renders nothing for an address without tokens.
const AddressTokenTransfersTokenSelect = ({ addressHash, value, onChange, w }: Props) => {
  const queryOptions = { enabled: Boolean(addressHash), refetchOnMount: false };
  const balancesQuery = useApiQuery('general:address_token_balances', { pathParams: { hash: addressHash }, queryOptions });
  const transfersQuery = useApiQuery('general:address_token_transfers', { pathParams: { hash: addressHash }, queryOptions });

  const collection = React.useMemo(() => {
    const tokens = new Map<string, string>();
    (balancesQuery.data ?? []).forEach((balance) => tokens.set(balance.token.address_hash, getLabel(balance.token)));
    (transfersQuery.data?.items ?? []).forEach((transfer) => {
      if (transfer.token) {
        tokens.set(transfer.token.address_hash, getLabel(transfer.token));
      }
    });

    return createListCollection<SelectOption<string>>({
      items: [
        { value: ALL_TOKENS, label: 'All tokens' },
        ...[ ...tokens.entries() ]
          .map(([ hash, label ]) => ({ value: hash, label }))
          .sort((a, b) => a.label.localeCompare(b.label)),
      ],
    });
  }, [ balancesQuery.data, transfersQuery.data ]);

  const handleValueChange = React.useCallback(({ value }: { value: Array<string> }) => {
    onChange(value[0] && value[0] !== ALL_TOKENS ? value[0] : undefined);
  }, [ onChange ]);

  const selected = React.useMemo(() => [ value ?? ALL_TOKENS ], [ value ]);

  // only "All tokens": nothing to pick
  if (collection.items.length < 2) {
    return null;
  }

  return (
    <Select
      collection={ collection }
      placeholder="All tokens"
      value={ selected }
      onValueChange={ handleValueChange }
      w={ w ?? { base: '100%', lg: '260px' } }
      size="sm"
    />
  );
};

export default React.memo(AddressTokenTransfersTokenSelect);
