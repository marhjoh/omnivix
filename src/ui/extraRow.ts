// Not in ShowAllRows.tsx, because a server component can't read a value from a client module.

/** How many rows ShowAllRows shows before "Show all", unless told otherwise. */
export const ROWS_SHOWN = 5;

/** Spread on every row of a list or table inside ShowAllRows. Marks the ones it hides at first. */
export function extraRow(index: number, shown = ROWS_SHOWN) {
  return index >= shown ? { "data-extra-row": "" } : undefined;
}
