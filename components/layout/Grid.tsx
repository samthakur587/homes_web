import { cx } from "@/lib/utils";

export function Grid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "mx-auto grid w-full max-w-[var(--max)] grid-cols-4 gap-x-3 px-[var(--gutter)] md:grid-cols-8 md:gap-x-4 lg:grid-cols-12 lg:gap-x-5",
        className,
      )}
    >
      {children}
    </div>
  );
}
