import { Suspense } from "react";
import Visit from "./Visit";

export const metadata = { title: "A visit · Porch Stories" };

// Reads ?demo=1 so the "Try a demo" button can pre-fill a sample family.
async function VisitWithParams({ searchParams }: { searchParams: PageProps<"/visit">["searchParams"] }) {
  const params = await searchParams;
  return <Visit demo={params.demo === "1"} />;
}

export default function VisitPage({ searchParams }: PageProps<"/visit">) {
  return (
    <Suspense fallback={null}>
      <VisitWithParams searchParams={searchParams} />
    </Suspense>
  );
}
