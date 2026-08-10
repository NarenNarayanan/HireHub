import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { BarChart3, Briefcase } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import { Card, CardBody } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import EmptyState from "../../components/EmptyState";
import apiList from "../../lib/apiList";

// Hex values mirroring tailwind.config.js's Ink & Ember palette - recharts
// renders to SVG fill/stroke attributes directly, so Tailwind utility
// classes don't apply here; these have to be the literal color tokens.
const COLORS = {
  ink: "#14162B",
  marigold: "#F0A857",
  coral: "#E4573D",
  sage: "#4F9D69",
  slate: "#6B7280",
};

const STATUS_LABELS = {
  applied: "Applied",
  shortlisted: "Shortlisted",
  accepted: "Accepted",
  finished: "Finished",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const STATUS_COLORS = {
  applied: COLORS.slate,
  shortlisted: COLORS.marigold,
  accepted: COLORS.sage,
  finished: COLORS.sage,
  rejected: COLORS.coral,
  cancelled: COLORS.slate,
};

const StatCard = ({ label, value }) => (
  <Card>
    <CardBody>
      <p className="text-sm text-ink-400">{label}</p>
      <p className="mt-1 font-mono text-3xl font-semibold text-ink">{value}</p>
    </CardBody>
  </Card>
);

const ChartCardSkeleton = () => (
  <Card>
    <CardBody className="flex flex-col gap-3">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-56 w-full" />
    </CardBody>
  </Card>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-ink-100 bg-white px-3 py-2 text-xs shadow-card">
      <p className="font-medium text-ink">{label}</p>
      <p className="font-mono text-ink-400">{payload[0].value} applications</p>
    </div>
  );
};

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [errored, setErrored] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    setLoading(true);
    axios
      .get(apiList.analyticsSummary, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((response) => setData(response.data))
      .catch(() => setErrored(true))
      .finally(() => setLoading(false));
  }, []);

  const funnelData = data?.funnel.map((f) => ({
    status: STATUS_LABELS[f.status],
    count: f.count,
    key: f.status,
  }));

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-12">
      <h1 className="font-display text-3xl font-medium text-ink">Analytics</h1>

      {loading ? (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
          <ChartCardSkeleton />
          <ChartCardSkeleton />
        </div>
      ) : errored ? (
        <EmptyState
          icon={BarChart3}
          title="Couldn't load analytics"
          description="Something went wrong reaching the server. Try refreshing the page."
        />
      ) : data.jobCount === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Nothing to show yet"
          description="Post a job to start seeing application analytics here."
          action={
            <Button asChild>
              <Link to="/addjob">Post a job</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard label="Jobs posted" value={data.jobCount} />
            <StatCard label="Total applications" value={data.totalApplications} />
          </div>

          <Card>
            <CardBody className="flex flex-col gap-4">
              <h2 className="font-display text-lg font-medium text-ink">Application funnel</h2>
              {data.totalApplications === 0 ? (
                <p className="py-8 text-center text-sm text-ink-300">
                  No applications yet across your jobs.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={funnelData} margin={{ left: -20 }}>
                      <CartesianGrid vertical={false} stroke="#E2E2E9" />
                      <XAxis
                        dataKey="status"
                        tick={{ fontSize: 12, fill: COLORS.slate }}
                        axisLine={{ stroke: "#E2E2E9" }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12, fill: COLORS.slate }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F3F3F6" }} />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {funnelData.map((entry) => (
                          <Cell key={entry.key} fill={STATUS_COLORS[entry.key]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex flex-col gap-4">
              <h2 className="font-display text-lg font-medium text-ink">
                Applications received — last 30 days
              </h2>
              {data.daily.length === 0 ? (
                <p className="py-8 text-center text-sm text-ink-300">
                  No applications in the last 30 days.
                </p>
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.daily} margin={{ left: -20 }}>
                      <CartesianGrid vertical={false} stroke="#E2E2E9" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11, fill: COLORS.slate }}
                        axisLine={{ stroke: "#E2E2E9" }}
                        tickLine={false}
                        minTickGap={24}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12, fill: COLORS.slate }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke={COLORS.marigold}
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: COLORS.marigold }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardBody>
          </Card>

          {data.topJobs.length > 0 && (
            <Card>
              <CardBody className="flex flex-col gap-3">
                <h2 className="font-display text-lg font-medium text-ink">Top jobs by applicants</h2>
                <div className="flex flex-col gap-2">
                  {data.topJobs.map((job) => (
                    <div
                      key={job.jobId}
                      className="flex items-center justify-between rounded-xl border border-ink-100 px-4 py-2.5"
                    >
                      <span className="text-sm text-ink">{job.title}</span>
                      <span className="font-mono text-sm text-ink-400">{job.count}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default Analytics;
