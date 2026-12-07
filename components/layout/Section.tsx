import { Grid } from "@/components/layout/Grid";
import { cx } from "@/lib/utils";

export function Section({
  id,
  index,
  label,
  children,
  className,
}: {
  id: string;
  index: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cx("border-t border-ink", className)}>
      <Grid className="py-[var(--section-y)]">
        <p className="label col-span-full text-mid">
          <span className="text-cocoa">{index}</span>
          <span aria-hidden className="mx-3">
            —
          </span>
          {label}
        </p>
        {children}
      </Grid>
    </section>
  );
}
