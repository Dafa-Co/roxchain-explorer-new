import React from 'react';

import useApiQuery from 'lib/api/useApiQuery';
import ChartPanel from 'ui/home/charts/ChartPanel';
import type { DonutSegment } from 'ui/shared/DonutChart';
import DonutChart from 'ui/shared/DonutChart';

interface Props {
  hash: string;
  isEnabled: boolean;
}

const CATEGORIES: Array<Omit<DonutSegment, 'value'>> = [
  { id: 'sent', label: 'Sent', color: { _light: 'blue.800', _dark: 'blue.200' } },
  { id: 'received', label: 'Received', color: { _light: 'blue.400', _dark: 'blue.500' } },
  { id: 'self', label: 'To itself', color: { _light: 'teal.400', _dark: 'teal.300' } },
];

// RoxChain address page: donut chart of the direction of the latest transactions of the address
// (one page of the list, at most 50): sent by the address or received by it.
const AddressActivityChart = ({ hash, isEnabled }: Props) => {
  const { data, isPending, isError } = useApiQuery('general:address_txs', {
    pathParams: { hash },
    queryOptions: { enabled: isEnabled && Boolean(hash) },
  });

  const txs = data?.items;

  const segments = React.useMemo(() => {
    const address = hash.toLowerCase();
    const counts = { sent: 0, received: 0, self: 0 };
    (txs ?? []).forEach((tx) => {
      const isFrom = tx.from.hash.toLowerCase() === address;
      const isTo = (tx.to?.hash ?? tx.created_contract?.hash ?? '').toLowerCase() === address;
      if (isFrom && isTo) {
        counts.self++;
      } else if (isFrom) {
        counts.sent++;
      } else {
        counts.received++;
      }
    });
    return CATEGORIES.map((category) => ({ ...category, value: counts[category.id as keyof typeof counts] }));
  }, [ hash, txs ]);

  const total = txs?.length ?? 0;

  if (isError || (!isPending && total === 0)) {
    return null;
  }

  return (
    <ChartPanel
      title="Activity"
      subtitle={ isPending ? 'Latest transactions' : `Sent and received, latest ${ total } transactions` }
      w={{ base: '100%', lg: '380px', xl: '440px' }}
      flexShrink={ 0 }
    >
      <DonutChart segments={ segments } total={ total } totalLabel="transactions" isLoading={ isPending }/>
    </ChartPanel>
  );
};

export default React.memo(AddressActivityChart);
