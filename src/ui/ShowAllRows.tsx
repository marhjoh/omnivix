import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import styles from "@/src/ui/showAllRows.module.css";

/** A long list, cut short with a button for the rest. `children` draws each of the two parts. */
export function ShowAllRows<Row>({
  rows,
  shown = 5,
  children,
}: {
  rows: Row[];
  shown?: number;
  children: (rows: Row[], isRest: boolean) => ReactNode;
}) {
  return (
    <>
      {children(rows.slice(0, shown), false)}
      {rows.length > shown && (
        <details className={`sliding-details ${styles.rest}`}>
          <summary className={`btn-secondary ${styles.button}`}>
            <span className={styles.whenClosed}>Show all {rows.length}</span>
            <span className={styles.whenOpen}>Show fewer</span>
            <ChevronDown size={16} aria-hidden />
          </summary>
          {children(rows.slice(shown), true)}
        </details>
      )}
    </>
  );
}
