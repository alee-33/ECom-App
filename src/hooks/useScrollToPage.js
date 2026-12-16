import { useEffect, useRef } from 'react';

export function useScrollToPage(page, targetRef) {
  const previousPage = useRef(page);

  useEffect(() => {
    if (previousPage.current !== page) targetRef.current?.scrollIntoView();
    previousPage.current = page;
  }, [page, targetRef]);
}
