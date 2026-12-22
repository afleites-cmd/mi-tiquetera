import { PaginaStock } from "@/components/stock/PaginaStock";

export const dynamic = "force-dynamic";

export default function Page(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <PaginaStock area="PAPELERIA" searchParams={props.searchParams} />;
}
