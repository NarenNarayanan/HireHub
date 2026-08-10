import { Card, CardBody } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

const ApplicationTileSkeleton = () => (
  <Card>
    <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-1 flex-col gap-3">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-3 w-40" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="flex gap-1.5">
          <Skeleton className="h-6 w-14 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-7 w-24 shrink-0 rounded-full" />
    </CardBody>
  </Card>
);

export default ApplicationTileSkeleton;
