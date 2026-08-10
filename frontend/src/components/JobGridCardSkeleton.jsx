import { Card, CardBody } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

const JobGridCardSkeleton = () => (
  <Card>
    <CardBody className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="h-3.5 w-32" />
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
      <div className="flex gap-1.5 pt-2">
        <Skeleton className="h-6 w-14 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-12 rounded-full" />
      </div>
      <Skeleton className="mt-3 h-11 w-full rounded-full" />
    </CardBody>
  </Card>
);

export default JobGridCardSkeleton;
