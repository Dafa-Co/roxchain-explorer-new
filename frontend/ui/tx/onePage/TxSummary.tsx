import { Box, Flex, Grid, HStack, Text } from '@chakra-ui/react';
import React from 'react';

import type { AddressParam } from 'types/api/addressParams';
import type { Transaction } from 'types/api/transaction';

import config from 'configs/app';
import { Skeleton } from 'toolkit/chakra/skeleton';
import AddressEntity from 'ui/shared/entities/address/AddressEntity';
import NftEntity from 'ui/shared/entities/nft/NftEntity';
import IconSvg from 'ui/shared/IconSvg';
import TxStatus from 'ui/shared/statusTag/TxStatus';
import TimeWithTooltip from 'ui/shared/time/TimeWithTooltip';
import NativeCoinValue from 'ui/shared/value/NativeCoinValue';
import TokenValue from 'ui/shared/value/TokenValue';
import TxType from 'ui/txs/TxType';

interface Props {
  data: Transaction;
  isLoading?: boolean;
}

// decimals of the dollar amount: with two, a small amount would read "< $0.01"
const USD_ACCURACY = 8;

interface PartyProps {
  label: string;
  address: AddressParam | null | undefined;
  isLoading?: boolean;
}

const Party = ({ label, address, isLoading }: PartyProps) => (
  <Flex
    direction="column"
    minW={ 0 }
    rowGap={ 2 }
    borderRadius="md"
    borderWidth="1px"
    borderColor="border.divider"
    bgColor={{ _light: 'gray.50', _dark: 'whiteAlpha.50' }}
    px={{ base: 3, lg: 5 }}
    py={{ base: 3, lg: 4 }}
  >
    <Text textStyle="xs" fontWeight={ 700 } letterSpacing="0.08em" textTransform="uppercase" color={{ _light: 'blue.600', _dark: 'blue.200' }}>
      { label }
    </Text>
    { address ? (
      <AddressEntity
        address={ address }
        isLoading={ isLoading }
        truncation="dynamic"
        fontWeight={ 600 }
        textStyle={{ base: 'sm', lg: 'md' }}
        w="100%"
      />
    ) : <Text color="text.secondary">—</Text> }
  </Flex>
);

// RoxChain transaction page: the transaction at a glance. What moved (ROX, or the token and its amount),
// from whom to whom, whether it succeeded and when.
// For a token transfer the sender and the receiver of the token are shown, not the token contract.
const TxSummary = ({ data, isLoading }: Props) => {
  const transfers = data.token_transfers ?? [];
  const transfer = data.value === '0' ? transfers[0] : undefined;
  const total = transfer?.total;
  const moreTransfers = transfer ? transfers.length - 1 : 0;

  const from = transfer ? transfer.from : data.from;
  const to = transfer ? transfer.to : (data.to ?? data.created_contract);

  const fixedUsdPrice = config.chain.currency.fixedUsdPrice ? String(config.chain.currency.fixedUsdPrice) : null;

  const amount = (() => {
    // fungible tokens (ERC-20, also ERC-1155 / ERC-404 amounts): "10 USDT"
    if (transfer?.token && total && 'value' in total && total.value) {
      return (
        <TokenValue
          amount={ total.value }
          token={ transfer.token }
          decimals={ total.decimals ?? transfer.token.decimals }
          loading={ isLoading }
        />
      );
    }

    // NFTs (ERC-721): no amount, the collection and the token id
    if (transfer?.token && total && 'token_id' in total && total.token_id) {
      return (
        <HStack gap={ 2 } flexWrap="wrap">
          <span>{ transfer.token.symbol || transfer.token.name || 'NFT' }</span>
          <NftEntity hash={ transfer.token.address_hash } id={ total.token_id } instance={ total.token_instance } isLoading={ isLoading } noCopy/>
        </HStack>
      );
    }

    return (
      <NativeCoinValue
        amount={ data.value }
        exchangeRate={ data.exchange_rate || fixedUsdPrice }
        accuracyUsd={ USD_ACCURACY }
        loading={ isLoading }
        flexWrap="wrap"
      />
    );
  })();

  return (
    <Box
      borderWidth="1px"
      borderColor="border.divider"
      borderRadius="lg"
      bgColor="bg.card"
      boxShadow={{ _light: 'size.sm' }}
      p={{ base: 4, lg: 6 }}
    >
      <Flex alignItems="center" columnGap={ 2 } rowGap={ 2 } flexWrap="wrap" mb={{ base: 4, lg: 6 }}>
        <TxStatus status={ data.status } errorText={ data.status === 'error' ? data.result : undefined } isLoading={ isLoading } size="lg"/>
        <TxType types={ data.transaction_types } isLoading={ isLoading } size="lg"/>
        { data.timestamp && (
          <TimeWithTooltip
            timestamp={ data.timestamp }
            timeFormat="relative"
            enableIncrement
            isLoading={ isLoading }
            color="text.secondary"
            textStyle="sm"
            ml="auto"
          />
        ) }
      </Flex>

      <Skeleton
        loading={ isLoading }
        textStyle={{ base: 'heading.lg', lg: 'heading.xl' }}
        fontWeight={ 600 }
        color="heading"
        w="fit-content"
        maxW="100%"
      >
        { amount }
      </Skeleton>
      { moreTransfers > 0 && (
        <Text textStyle="sm" color="text.secondary" mt={ 1 }>
          and { moreTransfers } more token { moreTransfers === 1 ? 'transfer' : 'transfers' } in this transaction
        </Text>
      ) }

      <Grid
        templateColumns={{ base: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) auto minmax(0, 1fr)' }}
        columnGap={ 4 }
        rowGap={ 2 }
        alignItems="center"
        mt={{ base: 4, lg: 5 }}
      >
        <Party label="From" address={ from } isLoading={ isLoading }/>
        { /* the direction the value travels: from the sender to the receiver */ }
        <Flex
          alignItems="center"
          justifyContent="center"
          boxSize={ 10 }
          borderRadius="full"
          justifySelf="center"
          color={{ _light: 'white', _dark: 'blue.900' }}
          bgColor={{ _light: 'blue.800', _dark: 'blue.200' }}
          transform={{ base: 'rotate(90deg)', lg: 'none' }}
        >
          <IconSvg name="arrows/east" boxSize={ 6 }/>
        </Flex>
        <Party label="To" address={ to } isLoading={ isLoading }/>
      </Grid>
    </Box>
  );
};

export default React.memo(TxSummary);
