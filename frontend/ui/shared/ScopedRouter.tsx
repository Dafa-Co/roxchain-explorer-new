import { omit, pick } from 'es-toolkit';
import { RouterContext } from 'next/dist/shared/lib/router-context.shared-runtime';
import type { NextRouter } from 'next/router';
import { useRouter } from 'next/router';
import React from 'react';

interface Props {
  children: React.ReactNode;
  // query params of the page that the part still needs (for example the address hash)
  keepParams: Array<string>;
  // query the part starts with (for example the id of the tab it used to be)
  initialQuery?: NextRouter['query'];
}

type Navigate = NextRouter['push'];

// RoxChain: gives a part of a page its own copy of the URL query.
// Lists keep their page, filters and sub-tab in the URL query. When several of them are stacked on one page
// (the address page without tabs) they would overwrite each other there, so each part is wrapped in this:
// changes of the query of the current page stay inside the part, everything else (links to other pages)
// goes to the real router.
const ScopedRouter = ({ children, keepParams, initialQuery }: Props) => {
  const router = useRouter();
  const [ localQuery, setLocalQuery ] = React.useState<NextRouter['query']>(initialQuery ?? {});

  const scopedRouter = React.useMemo(() => {
    const navigate = (method: 'push' | 'replace'): Navigate => (url, as, options) => {
      // a url object without a pathname, or with the pathname of this page, changes only the query
      const target = typeof url === 'object' && url !== null ? url as { pathname?: string; query?: unknown } : undefined;
      if (!target || (target.pathname && target.pathname !== router.pathname)) {
        return router[method](url, as, options);
      }

      const nextQuery = typeof target.query === 'object' && target.query !== null ? target.query as Record<string, unknown> : {};
      const ownQuery: NextRouter['query'] = {};
      Object.entries(omit(nextQuery, keepParams)).forEach(([ key, value ]) => {
        if (typeof value === 'string') {
          ownQuery[key] = value;
        } else if (Array.isArray(value)) {
          ownQuery[key] = value.map(String);
        } else if (value !== undefined && value !== null) {
          ownQuery[key] = String(value);
        }
      });
      setLocalQuery(ownQuery);
      return Promise.resolve(true);
    };

    return {
      ...router,
      query: { ...pick(router.query, keepParams), ...localQuery },
      push: navigate('push'),
      replace: navigate('replace'),
    };
  }, [ router, localQuery, keepParams ]);

  return (
    <RouterContext.Provider value={ scopedRouter }>
      { children }
    </RouterContext.Provider>
  );
};

export default React.memo(ScopedRouter);
