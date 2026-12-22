import { PaginaFactura } from "@/components/stock/PaginaFactura";

export const dynamic = "force-dynamic";

export default function Page(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <PaginaFactura area="PAPELERIA" searchParams={props.searchParams} />;
}
