import { Card, CardBody } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

const JobCardSkeleton = () => (
  <Card>
    <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-1 flex-col gap-3">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-3.5 w-24" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="flex gap-1.5">
          <Skeleton className="h-6 w-14 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
      </div>
      <div className="flex w-full shrink-0 flex-col gap-2 sm:w-44">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    </CardBody>
  </Card>
);

export default JobCardSkeleton;
