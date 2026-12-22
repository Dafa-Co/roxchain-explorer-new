import React from 'react';

interface TokenFilter {
  // address of the selected token, undefined for all tokens
  token: string | undefined;
  setToken: (token: string | undefined) => void;
}

// RoxChain address page: the token picked in the Overview box filters the token transfers further down the page.
// Without a provider (other pages) the token transfers keep the filter to themselves.
const AddressTokenFilterContext = React.createContext<TokenFilter | null>(null);

export const AddressTokenFilterProvider = AddressTokenFilterContext.Provider;

export function useAddressTokenFilter() {
  return React.useContext(AddressTokenFilterContext);
}
