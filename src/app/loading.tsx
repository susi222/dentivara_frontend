import { PageSpinner } from "@/components/ui/page-spinner";

/** Shown while any page is opening (Next.js wraps every page in this while it loads). */
export default function Loading() {
  return <PageSpinner className="min-h-dvh" />;
}
