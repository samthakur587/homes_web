import { CountUp } from "@/components/ui/CountUp";
import { prices as fallbackPrices } from "@/content/site";

type Price = { name: string; amount: number; prefix: string };

export function Pricing({ rows = fallbackPrices }: { rows?: readonly Price[] }) {
  return (
    <section id="pricing" className="border-t border-ink" aria-labelledby="pricing-title">
      <div className="mx-auto max-w-[var(--max)] px-[var(--gutter)] py-[var(--section-y)]">
        <p className="label text-mid">
          <span className="text-cocoa">06</span>
          <span className="mx-3">—</span>
          The prices
        </p>
        <h2 id="pricing-title" className="display mt-6 text-section">
          Pricing
        </h2>
        <table className="mt-12 w-full border-collapse text-left">
          <caption className="sr-only">Blouse and saree finishing prices in rupees</caption>
          <thead>
            <tr className="label border-b border-ink text-mid">
              <th scope="col" className="py-3 font-medium">
                Piece
              </th>
              <th scope="col" className="py-3 text-right font-medium">
                Price
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.name}
                className="group border-b border-[var(--line-soft)] transition-colors duration-300 hover:bg-ink hover:text-bone"
              >
                <th scope="row" className="py-5 pr-6 font-normal">
                  {row.name}
                </th>
                <td className="py-5 text-right text-cocoa group-hover:text-bone [&_*]:group-hover:text-bone">
                  <span className="inline-block text-inherit group-hover:text-bone">
                    <CountUp value={row.amount} prefix={row.prefix} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-8 flex flex-col gap-2">
          <p className="label text-mid">Pickup and delivery included</p>
          <p className="label text-mid">One alteration included</p>
          <p className="max-w-[46ch] text-sm text-ink-soft">
            Fabric sourcing is ₹500 per garment. Cloth is extra.
          </p>
        </div>
      </div>
    </section>
  );
}
