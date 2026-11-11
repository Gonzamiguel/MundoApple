import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 md:grid-cols-2">
      <Skeleton className="h-80" />
      <Skeleton className="h-80" />
      <Skeleton className="h-80" />
      <Skeleton className="h-80" />
    </div>
  );
}
