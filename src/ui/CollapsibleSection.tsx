import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import styles from "@/src/ui/collapsibleSection.module.css";

export function CollapsibleSection({
  title,
  titleClassName,
  startsClosed = false,
  className,
  children,
}: {
  title: string;
  titleClassName: string;
  startsClosed?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={className}>
      <details className={`sliding-details ${styles.details}`} open={!startsClosed}>
        <summary className={styles.header}>
          <h2 id={titleId} className={`gradient-text ${titleClassName}`}>
            {title}
          </h2>
          <ChevronDown className={styles.chevron} aria-hidden />
        </summary>
        {children}
      </details>
    </section>
  );
}
