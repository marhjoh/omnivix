"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { ROWS_SHOWN } from "@/src/ui/extraRow";
import styles from "@/src/ui/showAllRows.module.css";

/** A list or table in `children`, with a button for the rows it marked with `extraRow`. */
export function ShowAllRows({
  count,
  shown = ROWS_SHOWN,
  children,
}: {
  /** How many rows `children` has. */
  count: number;
  shown?: number;
  children: ReactNode;
}) {
  const [showsAll, setShowsAll] = useState(false);
  if (count <= shown) return children;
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
