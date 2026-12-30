import { useLocation } from 'react-router';

/** Given to links from a list to one of its rows, so that the way back leads to the same list. */
export function useListState() {
  const { pathname, search } = useLocation();
  return { list: pathname + search };
}

/** Makes the whole row of a table (`relative`) follow the link in it. */
export const ROW_LINK =
  'font-medium text-foreground after:absolute after:inset-0 after:content-[""] hover:text-primary hover:underline';
export const LINKED_ROW = 'relative hover:bg-muted/50 focus-within:bg-muted/50';
