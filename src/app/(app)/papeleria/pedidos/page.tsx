import { PaginaPedido } from "@/components/stock/PaginaPedido";

export const dynamic = "force-dynamic";

export default function Page(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <PaginaPedido area="PAPELERIA" searchParams={props.searchParams} />;
}
