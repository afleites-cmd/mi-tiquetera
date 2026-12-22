import { PaginaConsolidado } from "@/components/stock/PaginaConsolidado";

export const dynamic = "force-dynamic";

export default function Page(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <PaginaConsolidado area="PAPELERIA" searchParams={props.searchParams} />;
}
