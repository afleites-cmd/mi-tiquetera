import { PaginaHistorial } from "@/components/stock/PaginaHistorial";

export const dynamic = "force-dynamic";

export default function Page(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <PaginaHistorial area="PAPELERIA" searchParams={props.searchParams} />;
}
