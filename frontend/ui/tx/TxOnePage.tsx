import React from 'react';

import type { TabItemRegular } from 'toolkit/components/AdaptiveTabs/types';

import OnePageSection from 'ui/shared/OnePageSection';

import TxFactBoxes from './onePage/TxFactBoxes';
import TxSummary from './onePage/TxSummary';
import type { TxQuery } from './useTxQuery';

interface Props {
  // what used to be the tabs of the transaction page
  tabs: Array<TabItemRegular>;
  txQuery: TxQuery;
  // the summary needs the data of the transaction from the API; without it only the sections are shown
  hasSummary: boolean;
}

// the hash is all that the parts need from the URL of the page
const KEEP_PARAMS = [ 'hash' ];
const DETAILS_ID = 'index';
const TOKEN_TRANSFERS_ID = 'token_transfers';
// parts that only a transaction with a contract can have something in
const CONTRACT_ONLY_IDS = [ 'internal', 'logs', 'raw_trace' ];

const getId = (tab: TabItemRegular) => Array.isArray(tab.id) ? tab.id[0] : tab.id;

// RoxChain: the transaction page as one page instead of tabs.
// From top to bottom: the summary (what moved, from whom to whom), three boxes (status, fee, gas), the token
// transfers if the transaction has any, the full list of details, and then the other former tabs as sections.
// A plain transfer between two accounts has no internal transactions, logs or trace: those sections are shown
// only for a transaction that involves a contract.
const TxOnePage = ({ tabs, txQuery, hasSummary }: Props) => {
  const data = txQuery.data;
  const isLoading = txQuery.isPlaceholderData;

  const hasTokenTransfers = Boolean(data?.token_transfers?.length) || Boolean(data?.token_transfers_overflow);
  const hasContract = Boolean(data?.to?.is_contract) || Boolean(data?.created_contract);

  const details = tabs.find((tab) => getId(tab) === DETAILS_ID);
  const tokenTransfers = hasTokenTransfers && !isLoading ? tabs.find((tab) => getId(tab) === TOKEN_TRANSFERS_ID) : undefined;
  const otherSections = isLoading ? [] : tabs.filter((tab) => {
    const id = getId(tab);
    if (id === DETAILS_ID || id === TOKEN_TRANSFERS_ID) {
      return false;
    }
    return CONTRACT_ONLY_IDS.includes(id) ? hasContract : true;
  });

  const renderSection = (tab: TabItemRegular, title?: string) => (
    <OnePageSection
      key={ getId(tab) }
      id={ getId(tab) }
      title={ title ?? (typeof tab.title === 'function' ? tab.title() : tab.title) }
      count={ tab.count }
      keepParams={ KEEP_PARAMS }
    >
      { tab.component }
    </OnePageSection>
  );

  return (
    <>
      { hasSummary && data && (
        <>
          <TxSummary data={ data } isLoading={ isLoading }/>
          <TxFactBoxes data={ data } isLoading={ isLoading }/>
        </>
      ) }
      { tokenTransfers && renderSection(tokenTransfers) }
      { details && renderSection(details, hasSummary ? 'All details' : 'Details') }
      { otherSections.map((tab) => renderSection(tab)) }
    </>
  );
};

export default React.memo(TxOnePage);
