"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Card, Skeleton } from "@/components/ui/card"

export function PageHeader({
  title,
  text,
  action,
}: {
  title: string
  text?: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {text && <p className="mt-1.5 text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string
  value: React.ReactNode
  icon: React.ElementType
  hint?: string
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-4xl leading-none">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  )
}

export const StatGrid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
)

export const StatSkeletons = ({ n = 4 }: { n?: number }) => (
  <StatGrid>
    {Array.from({ length: n }, (_, i) => (
      <Skeleton key={i} className="h-32" />
    ))}
  </StatGrid>
)

const PALETTE: Record<string, string> = {
  pending: "var(--warning)",
  accepted: "var(--success)",
  approved: "var(--success)",
  rejected: "var(--danger)",
  cancelled: "var(--muted-foreground)",
  inactive: "var(--muted-foreground)",
  customers: "var(--primary)",
  vendors: "var(--accent)",
}

export function ChartCard({
  title,
  data,
}: {
  title: string
  data: { name: string; value: number }[]
  type?: "bar" | "pie"
}) {
  return (
    <Card className="p-5">
      <h2 className="font-display text-xl">{title}</h2>
      <div className="mt-4 h-60">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: -20, right: 8 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 12,
                color: "var(--foreground)",
              }}
            />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {data.map((d) => (
                <Cell
                  key={d.name}
                  fill={PALETTE[d.name.toLowerCase()] ?? "var(--primary)"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export function DonutCard({
  title,
  data,
}: {
  title: string
  data: { name: string; value: number }[]
}) {
  const total = data.reduce((a, d) => a + d.value, 0)
  return (
    <Card className="p-5">
      <h2 className="font-display text-xl">{title}</h2>
      <div className="mt-4 h-60">
        {total === 0 ? (
          <p className="grid h-full place-items-center text-sm text-muted-foreground">
            No data yet
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                stroke="none"
              >
                {data.map((d) => (
                  <Cell
                    key={d.name}
                    fill={PALETTE[d.name.toLowerCase()] ?? "var(--primary)"}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  color: "var(--foreground)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {data.map((d) => (
          <span key={d.name} className="flex items-center gap-1.5 capitalize">
            <i
              className="size-2.5 rounded-full"
              style={{
                background: PALETTE[d.name.toLowerCase()] ?? "var(--primary)",
              }}
            />
            {d.name} ({d.value})
          </span>
        ))}
      </div>
    </Card>
  )
}

export function DataTable({
  head,
  children,
}: {
  head: string[]
  children: React.ReactNode
}) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
            <tr>
              {head.map((h) => (
                <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border [&_td]:px-4 [&_td]:py-3 [&_td]:align-middle">
            {children}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export const TableSkeleton = () => (
  <div className="space-y-3">
    {Array.from({ length: 5 }, (_, i) => (
      <Skeleton key={i} className="h-14" />
    ))}
  </div>
)
