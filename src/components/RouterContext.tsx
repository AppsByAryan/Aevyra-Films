import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { matchRoute, type AppRoute } from '../utils/contentHelpers';

interface RouterContextValue {
  pathname: string;
  search: string;
  route: AppRoute;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [locationState, setLocationState] = useState(() => ({
    pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
    search: typeof window !== 'undefined' ? window.location.search : '',
  }));

  useEffect(() => {
    const handlePopState = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    const targetUrl = new URL(to, window.location.origin);
    const nextPathname = targetUrl.pathname;
    const nextSearch = targetUrl.search;
    const fullPath = `${nextPathname}${nextSearch}${targetUrl.hash}`;

    if (
      nextPathname === window.location.pathname &&
      nextSearch === window.location.search &&
      !targetUrl.hash
    ) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (options?.replace) {
      window.history.replaceState({}, '', fullPath);
    } else {
      window.history.pushState({}, '', fullPath);
    }

    setLocationState({
      pathname: nextPathname,
      search: nextSearch,
    });

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const route = useMemo(
    () => matchRoute(locationState.pathname, locationState.search),
    [locationState.pathname, locationState.search]
  );

  const value = useMemo(
    () => ({
      pathname: locationState.pathname,
      search: locationState.search,
      route,
      navigate,
    }),
    [locationState.pathname, locationState.search, route, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

export function usePageMeta({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) {
        el.setAttribute('content', content);
      }
    };

    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
  }, [title, description]);
}
