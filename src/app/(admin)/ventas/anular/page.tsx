import Link from "next/link";
import { Ban } from "lucide-react";
import { EmptyState, NeedsDatabase, PageHeader, Panel, TableWrap } from "@/components/ui/page";
import { formatMoney } from "@/lib/format";
import { CHANNEL, formatDateTime } from "@/lib/labels";
import { loadAs } from "@/lib/server/page";

export const metadata = { title: "Anular venta" };

/** Buscar una venta para anularla. Solo dueña y administración (también lo exige la base de datos). */
export default async function CancelSalePickerPage(props: PageProps<"/ventas/anular">) {
  const sp = await props.searchParams;
  const q = String(sp.q ?? "").trim().replace(/^#/, "");
  const res = await loadAs((tx) => tx<{ id: number; number: number; sale_date: Date; channel: string; total_cents: number;
    customer: string | null; seller: string | null; invoice: string }[]>`
    select s.id, s.number, s.sale_date, s.channel::text, s.total_cents, c.full_name as customer, pr.full_name as seller, i.number as invoice
    from public.sales s join public.invoices i on i.sale_id = s.id
    left join public.customers c on c.id = s.customer_id left join public.profiles pr on pr.id = s.sold_by
    where s.status = 'completed'
      and not exists (select 1 from public.returns r where r.sale_id = s.id)
      and (${q} = '' or s.number::text = ${q} or i.number ilike '%' || ${q} || '%' or c.full_name ilike '%' || ${q} || '%')
    order by s.sale_date desc limit 60`, { admin: true });
  if (!res) return <NeedsDatabase />;
  const rows = res.data;
  return (
    <div className="mx-auto max-w-[1100px] space-y-5">
      <PageHeader title="Anular venta" back={{ href: "/ventas", label: "Ventas" }}
                  description="Busque la venta y ábrala para anularla. La venta no se borra: queda marcada como anulada, la mercancía vuelve al inventario y se guarda quién la anuló, cuándo y por qué." />
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="No. de venta, factura (FAC-000123) o cliente" className="input min-w-64 flex-1" />
        <button className="rounded-xl border border-line bg-white px-4 text-sm font-medium text-plum hover:bg-blush-soft">Buscar</button>
      </form>
      <Panel>
        {rows.length === 0 ? <EmptyState title={q ? "No se encontró ninguna venta que se pueda anular" : "No hay ventas para anular"} /> : (
          <TableWrap><table className="table-base">
            <thead><tr><th>Venta</th><th>Fecha</th><th>Cliente</th><th>Canal</th><th>Vendedora</th><th className="text-right">Total</th><th /></tr></thead>
            <tbody>{rows.map((s) => (
              <tr key={s.id}>
                <td className="font-medium">#{s.number}<span className="block text-xs text-muted">{s.invoice}</span></td>
                <td className="whitespace-nowrap text-muted">{formatDateTime(s.sale_date)}</td>
                <td>{s.customer ?? <span className="text-muted">Cliente general</span>}</td>
                <td>{CHANNEL[s.channel]}</td>
                <td className="text-muted">{s.seller ?? "—"}</td>
                <td className="tabular text-right font-semibold">{formatMoney(s.total_cents)}</td>
                <td className="text-right">
                  <Link href={`/ventas/${s.id}#anular`} className="inline-flex items-center gap-1.5 rounded-lg bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger hover:opacity-80">
                    <Ban className="h-3.5 w-3.5" /> Anular
                  </Link>
                </td>
              </tr>))}</tbody>
          </table></TableWrap>
        )}
      </Panel>
      <p className="text-xs text-muted">Las ventas con devoluciones no aparecen aquí: primero se resuelven desde la venta.</p>
    </div>
  );
}
