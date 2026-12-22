import type { FlexProps } from '@chakra-ui/react';
import { Flex, Text } from '@chakra-ui/react';
import React from 'react';

import type { TokenTransfer } from 'types/api/tokenTransfer';
import type { Transaction } from 'types/api/transaction';

import useApiQuery from 'lib/api/useApiQuery';
import { Badge } from 'toolkit/chakra/badge';
import NftEntity from 'ui/shared/entities/nft/NftEntity';
import NativeCoinValue from 'ui/shared/value/NativeCoinValue';
import TokenValue from 'ui/shared/value/TokenValue';

interface Props extends FlexProps {
  readonly tx: Transaction;
  // the address whose page the transaction is listed on
  readonly currentAddress: string;
  readonly isLoading?: boolean;
}

const ACCURACY = 5;
const NFT_COLLECTION_MAX_W = '120px';

type Direction = 'in' | 'out' | 'self';

const DIRECTIONS: Record<Direction, { label: string; colorPalette: 'green' | 'orange' | 'gray' }> = {
  'in': { label: 'IN', colorPalette: 'green' },
  out: { label: 'OUT', colorPalette: 'orange' },
  self: { label: 'SELF', colorPalette: 'gray' },
};

function getDirection(from: string | undefined, to: string | undefined, current: string): Direction | undefined {
  const isFrom = from?.toLowerCase() === current.toLowerCase();
  const isTo = to?.toLowerCase() === current.toLowerCase();
  if (isFrom && isTo) {
    return 'self';
  }
  if (isFrom) {
    return 'out';
  }
  if (isTo) {
    return 'in';
  }
}

// RoxChain address page: on one line, what a transaction moved for this address and in which direction:
// "OUT 25 USDT", "IN 1.5 ROX". A token transfer sends 0 ROX, so for it the token and its amount are shown.
// The token transfers are not part of the transactions list. They are looked up in the latest token transfers of
// the address (one request shared by all rows), and only a row that is not found there asks for its own transfers.
const TxTransferredValue = ({ tx, currentAddress, isLoading, ...rest }: Props) => {
  const isTokenTransfer = tx.value === '0' && Boolean(tx.transaction_types?.includes('token_transfer'));
  const isEnabled = isTokenTransfer && !isLoading;

  const addressTransfersQuery = useApiQuery('general:address_token_transfers', {
    pathParams: { hash: currentAddress },
    queryOptions: { enabled: isEnabled && Boolean(currentAddress), refetchOnMount: false },
  });
  const knownTransfer = addressTransfersQuery.data?.items.find((item) => item.transaction_hash === tx.hash);

  const txTransfersQuery = useApiQuery('general:tx_token_transfers', {
    pathParams: { hash: tx.hash },
    queryOptions: { enabled: isEnabled && !addressTransfersQuery.isPending && !knownTransfer, staleTime: Infinity },
  });

  const transfer: TokenTransfer | undefined = knownTransfer ?? (() => {
    const items = txTransfersQuery.data?.items ?? [];
    // of the transfers of the transaction, the one this address takes part in
    return items.find((item) => getDirection(item.from?.hash, item.to?.hash, currentAddress)) ?? items[0];
  })();
  const total = transfer?.total;

  const isTransferLoading = isTokenTransfer && !transfer && (addressTransfersQuery.isLoading || txTransfersQuery.isLoading);

  const direction = transfer ?
    getDirection(transfer.from?.hash, transfer.to?.hash, currentAddress) :
    getDirection(tx.from.hash, tx.to?.hash ?? tx.created_contract?.hash, currentAddress);

  const value = (() => {
    // fungible tokens (ERC-20, also ERC-1155 / ERC-404 amounts): "10 USDT"
    if (transfer?.token && total && 'value' in total && total.value) {
      return (
        <TokenValue
          amount={ total.value }
          token={ transfer.token }
          decimals={ total.decimals ?? transfer.token.decimals }
          accuracy={ ACCURACY }
          loading={ isLoading }
        />
      );
    }

    // NFTs (ERC-721): no amount, the collection and the token id, "collection #1"
    if (transfer?.token && total && 'token_id' in total && total.token_id) {
      const collection = transfer.token.symbol || transfer.token.name || '';
      return (
        <Flex as="span" display="inline-flex" alignItems="center" flexWrap="nowrap" minW={ 0 }>
          <Text as="span" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis" maxW={ NFT_COLLECTION_MAX_W } title={ collection }>
            { collection }
          </Text>
          <Text as="span" ml={ 1 }>#</Text>
          <NftEntity
            hash={ transfer.token.address_hash }
            id={ total.token_id }
            instance={ total.token_instance }
            isLoading={ isLoading }
            noIcon
            noCopy
          />
        </Flex>
      );
    }

    return (
      <NativeCoinValue
        amount={ tx.value }
        accuracy={ ACCURACY }
        loading={ isLoading || isTransferLoading }
      />
    );
  })();

  return (
    <Flex alignItems="center" justifyContent="flex-end" columnGap={ 2 } minW={ 0 } whiteSpace="nowrap" { ...rest }>
      { direction && (
        <Badge colorPalette={ DIRECTIONS[direction].colorPalette } loading={ isLoading } flexShrink={ 0 }>
          { DIRECTIONS[direction].label }
        </Badge>
      ) }
      { value }
    </Flex>
  );
};

export default React.memo(TxTransferredValue);
