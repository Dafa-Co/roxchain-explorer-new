import { Box } from '@chakra-ui/react';
import React from 'react';

const DEFAULT_OVERSCAN = 3;

interface Props<TItem> {
  items: Array<TItem>;
  // height of one row in px, including the gap under it
  rowHeight: number;
  // height of the visible area in px
  height: number;
  // rows rendered above and below the visible area
  overscan?: number;
  getKey: (item: TItem, index: number) => string | number;
  renderItem: (item: TItem, index: number) => React.ReactNode;
}

// RoxChain: a scrollable list of fixed-height rows that renders only the rows in view (virtual scrolling).
// Rows are placed by their index, so when a new item is added at the top the rows below glide down.
const VirtualList = <TItem,>({ items, rowHeight, height, overscan = DEFAULT_OVERSCAN, getKey, renderItem }: Props<TItem>) => {
  const [ scrollTop, setScrollTop ] = React.useState(0);
  const frame = React.useRef(0);

  const handleScroll = React.useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const nextScrollTop = event.currentTarget.scrollTop;
    window.cancelAnimationFrame(frame.current);
    frame.current = window.requestAnimationFrame(() => setScrollTop(nextScrollTop));
  }, []);

  React.useEffect(() => {
    return () => window.cancelAnimationFrame(frame.current);
  }, []);

  const totalHeight = items.length * rowHeight;
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(items.length, Math.ceil((scrollTop + height) / rowHeight) + overscan);

  return (
    <Box
      h={ `${ Math.min(height, totalHeight) }px` }
      overflowY="auto"
      overflowX="hidden"
      onScroll={ handleScroll }
    >
      <Box position="relative" h={ `${ totalHeight }px` }>
        { items.slice(start, end).map((item, offset) => {
          const index = start + offset;
          return (
            <Box
              key={ getKey(item, index) }
              position="absolute"
              top={ 0 }
              left={ 0 }
              right={ 0 }
              h={ `${ rowHeight }px` }
              overflow="hidden"
              transitionProperty="transform"
              transitionDuration="slow"
              transitionTimingFunction="ease"
              style={{ transform: `translateY(${ index * rowHeight }px)` }}
            >
              { renderItem(item, index) }
            </Box>
          );
        }) }
      </Box>
    </Box>
  );
};

export default VirtualList;
