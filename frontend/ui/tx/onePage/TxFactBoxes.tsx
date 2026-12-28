import { Box, Flex, Grid, Text } from '@chakra-ui/react';
import BigNumber from 'bignumber.js';
import React from 'react';

import type { Transaction } from 'types/api/transaction';

import config from 'configs/app';
import getConfirmationDuration from 'lib/tx/getConfirmationDuration';
import { Skeleton } from 'toolkit/chakra/skeleton';
import ChartPanel from 'ui/home/charts/ChartPanel';
import DetailedInfoTimestamp from 'ui/shared/DetailedInfo/DetailedInfoTimestamp';
import type { DonutSegment } from 'ui/shared/DonutChart';
import DonutChart from 'ui/shared/DonutChart';
import AddressEntity from 'ui/shared/entities/address/AddressEntity';
import BlockEntity from 'ui/shared/entities/block/BlockEntity';
import TxStatus from 'ui/shared/statusTag/TxStatus';
import TxFee from 'ui/shared/tx/TxFee';
import { WEI } from 'ui/shared/value/utils';

interface Props {
  data: Transaction;
  isLoading?: boolean;
}

interface RowProps {
  label: string;
  children: React.ReactNode;
}

const Row = ({ label, children }: RowProps) => (
  <Flex justifyContent="space-between" alignItems="center" columnGap={ 4 } minH="32px" textStyle="sm">
    <Text color="text.secondary" flexShrink={ 0 }>{ label }</Text>
    <Flex alignItems="center" justifyContent="flex-end" minW={ 0 } textAlign="right" fontWeight={ 500 }>
      { children }
    </Flex>
  </Flex>
);

// decimals shown for the fee and for its dollar amount: the fee is small (0.00001 ROX), and with two decimals
// its dollar amount would read "< $0.01"
const FEE_ACCURACY = 8;
const USD_ACCURACY = 8;

const GAS_SEGMENTS: Array<Omit<DonutSegment, 'value'>> = [
  { id: 'used', label: 'Used', color: { _light: 'blue.800', _dark: 'blue.200' } },
  { id: 'unused', label: 'Not used', color: { _light: 'blue.200', _dark: 'blue.700' } },
];

// RoxChain transaction page: three boxes under the summary: the status of the transaction, its fee, and how much
// of its gas limit it used.
const TxFactBoxes = ({ data, isLoading }: Props) => {
  const feePayer = React.useMemo(() => (data.rox_fee_payer ? { hash: data.rox_fee_payer } : undefined), [ data.rox_fee_payer ]);
  const fixedUsdPrice = config.chain.currency.fixedUsdPrice;

  const gas = React.useMemo(() => {
    if (!data.gas_used || !data.gas_limit) {
      return;
    }
    const used = BigNumber(data.gas_used);
    const limit = BigNumber(data.gas_limit);
    if (limit.isZero()) {
      return;
    }
    // price of one gas unit: 0 on RoxChain, where the chain charges a fixed fee instead
    const price = BigNumber(data.gas_price ?? 0).div(WEI);
    return {
      used,
      limit,
      price,
      percent: Math.round(used.div(limit).times(100).toNumber()),
      segments: [
        { ...GAS_SEGMENTS[0], value: used.toNumber() },
        { ...GAS_SEGMENTS[1], value: Math.max(0, limit.minus(used).toNumber()) },
      ],
    };
  }, [ data.gas_used, data.gas_limit, data.gas_price ]);

  const symbol = config.chain.currency.symbol;

  return (
    <Grid templateColumns={{ base: 'minmax(0, 1fr)', lg: 'repeat(3, minmax(0, 1fr))' }} gap={ 6 } alignItems="stretch" mt={ 6 }>
      <ChartPanel title="Status" subtitle="Where the transaction is on the chain">
        <Row label="Result">
          <TxStatus status={ data.status } errorText={ data.status === 'error' ? data.result : undefined } isLoading={ isLoading }/>
        </Row>
        <Row label="Block">
          { data.block_number !== null && data.block_number !== undefined ?
            <BlockEntity number={ data.block_number } isLoading={ isLoading } noIcon/> :
            <Skeleton loading={ isLoading }><span>Pending</span></Skeleton> }
        </Row>
        <Row label="Confirmations">
          <Skeleton loading={ isLoading }><span>{ (data.confirmations ?? 0).toLocaleString() }</span></Skeleton>
        </Row>
        { data.timestamp && (
          <Row label="Time">
            <DetailedInfoTimestamp timestamp={ data.timestamp } isLoading={ isLoading } noRelativeTime/>
          </Row>
        ) }
        { data.confirmation_duration && data.confirmation_duration.length > 0 && (
          <Row label="Speed">
            <Skeleton loading={ isLoading }><span>{ getConfirmationDuration(data.confirmation_duration) }</span></Skeleton>
          </Row>
        ) }
      </ChartPanel>

      <ChartPanel title="Fee" subtitle="What the transaction cost and who paid">
        <Row label="Transaction fee">
          <TxFee tx={ data } loading={ isLoading } accuracy={ FEE_ACCURACY } accuracyUsd={ USD_ACCURACY } justifyContent="flex-end"/>
        </Row>
        { feePayer && (
          <Row label="Paid by">
            <AddressEntity address={ feePayer } isLoading={ isLoading } truncation="constant" noCopy={ false }/>
          </Row>
        ) }
        { fixedUsdPrice && (
          <Row label="Rate">
            <Skeleton loading={ isLoading }><span>1 { config.chain.currency.symbol } = ${ fixedUsdPrice }</span></Skeleton>
          </Row>
        ) }
        <Row label="Nonce">
          <Skeleton loading={ isLoading }><span>{ data.nonce }</span></Skeleton>
        </Row>
        { data.position !== null && data.position !== undefined && (
          <Row label="Position in block">
            <Skeleton loading={ isLoading }><span>{ data.position }</span></Skeleton>
          </Row>
        ) }
      </ChartPanel>

      { gas && (
        <ChartPanel
          title="Gas units"
          subtitle={ `${ gas.used.toFormat() } gas units used of a limit of ${ gas.limit.toFormat() } gas units` }
        >
          { /* gas is a count of computing work, not an amount of ROX: what the transaction cost is the fee */ }
          <Box borderRadius="base" bgColor={{ _light: 'gray.50', _dark: 'whiteAlpha.50' }} px={ 3 } py={ 1 } mb={ 3 }>
            <Row label="Transaction fee">
              <TxFee tx={ data } loading={ isLoading } accuracy={ FEE_ACCURACY } accuracyUsd={ USD_ACCURACY } justifyContent="flex-end"/>
            </Row>
          </Box>
          <DonutChart segments={ gas.segments } total={ gas.percent } totalLabel="% of the limit" isLoading={ isLoading }/>
          <Text textStyle="xs" color="text.secondary" mt={ 3 }>
            Gas units measure the computing work of a transaction. They are not { symbol }: one gas unit
            costs { gas.price.toFormat() } { symbol } on { config.chain.shortName || 'RoxChain' }.
          </Text>
        </ChartPanel>
      ) }
    </Grid>
  );
};

export default React.memo(TxFactBoxes);
