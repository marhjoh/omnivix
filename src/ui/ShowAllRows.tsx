"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import styles from "@/src/ui/showAllRows.module.css";

/** A list or table in `children`, with a button that shows the rows marked with EXTRA_ROW. */
export function ShowAllRows({
  count,
  hasExtra,
  children,
}: {
  /** How many rows there are, for the button. */
  count: number;
  hasExtra: boolean;
  children: ReactNode;
}) {
  const [showsAll, setShowsAll] = useState(false);
  if (!hasExtra) return children;
  return (
    <div className={styles.rows} data-all={showsAll}>
      {children}
      <button
        type="button"
        className={`btn-secondary ${styles.button}`}
        aria-expanded={showsAll}
        onClick={() => setShowsAll(!showsAll)}
      >
        {showsAll ? "Show fewer" : `Show all ${count}`}
        <ChevronDown size={16} aria-hidden />
      </button>
    </div>
  );
}
