import React from 'react';

// RoxChain: where a paginated list scrolls to when its page or filters change.
// By default that is the top of the page. A list that is one section of a longer page (the address page)
// gets the element of its section here, so the reader stays at that section.
const ScrollTargetContext = React.createContext<React.RefObject<HTMLElement | null> | null>(null);

export default ScrollTargetContext;
