import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  FileText,
  AlertTriangle,
  ShieldCheck,
  GitBranch,
  Building2,
  LayoutDashboard,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SalesChart } from "@/components/charts/sales-chart";
import { ProfitChart } from "@/components/charts/profit-chart";
import { TopProductsChart } from "@/components/charts/top-products-chart";
import { PaymentStatusChart } from "@/components/charts/payment-status-chart";
import { formatCurrency, formatDate } from "@/lib/utils";

const stats = [
  {
    title: "Today's Sales",
    value: "₹1,24,500",
    trend: "+12.5%",
    trendUp: true,
    description: "vs yesterday",
    icon: DollarSign,
    iconBg: "bg-primary-100",
    iconColor: "text-primary-600",
  },
  {
    title: "Today's Profit",
    value: "₹38,200",
    trend: "+8.2%",
    trendUp: true,
    description: "vs yesterday",
    icon: TrendingUp,
    iconBg: "bg-success-100",
    iconColor: "text-success-600",
  },
  {
    title: "Total Invoices",
    value: "248",
    trend: "-3.1%",
    trendUp: false,
    description: "this month",
    icon: FileText,
    iconBg: "bg-warning-100",
    iconColor: "text-warning-600",
  },
  {
    title: "Low Stock Items",
    value: "7",
    trend: "+2",
    trendUp: false,
    description: "needs reorder",
    icon: AlertTriangle,
    iconBg: "bg-danger-100",
    iconColor: "text-danger-600",
  },
];

const recentInvoices = [
  { id: "INV-042", customer: "Tata Solar Ltd", amount: 48500, status: "paid", date: "2026-03-26" },
  { id: "INV-041", customer: "Rajesh Enterprises", amount: 12300, status: "pending", date: "2026-03-25" },
  { id: "INV-040", customer: "Green Energy Co.", amount: 87200, status: "paid", date: "2026-03-25" },
  { id: "INV-039", customer: "SunPower Pvt Ltd", amount: 34100, status: "overdue", date: "2026-03-20" },
  { id: "INV-038", customer: "Adani Solar", amount: 156000, status: "paid", date: "2026-03-19" },
];

const lowStockItems = [
  { name: "Solar Panel 400W", current: 3, min: 10, unit: "pcs" },
  { name: "Inverter 5kW", current: 1, min: 5, unit: "pcs" },
  { name: "Battery 100Ah", current: 4, min: 8, unit: "pcs" },
  { name: "MC4 Connector Pair", current: 12, min: 50, unit: "pcs" },
  { name: "DC Cable 6mm", current: 25, min: 100, unit: "m" },
];


const statusVariant = {
  paid: "success",
  pending: "warning",
  overdue: "danger",
};

const ROLE_ACCESS = [
  {
    role: "SALES",
    label: "Sales Team",
    hex: "#f97316",
    bg: "bg-orange-50",
    border: "border-orange-200",
    text: "text-orange-700",
    dot: "bg-orange-400",
    b2c: [
      { id: 1, name: "Lead Received" },
      { id: 2, name: "Lead Confirmed" },
      { id: 3, name: "Docs Received" },
    ],
    b2b: [{ id: 1, name: "Order Received" }],
    b2bNone: false,
    dashboard: ["My leads & conversions", "Lead source breakdown", "Follow-up reminders"],
  },
  {
    role: "DOCS",
    label: "Documentation",
    hex: "#3b82f6",
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    dot: "bg-blue-400",
    b2c: [
      { id: 4, name: "Docs Verified" },
      { id: 5, name: "PMS Applied" },
      { id: 10, name: "Clearance Done" },
    ],
    b2b: [],
    b2bNone: true,
    dashboard: ["Pending verifications", "Portal submission status", "Document checklist"],
  },
  {
    role: "ACCOUNTS",
    label: "Accounts",
    hex: "#f59e0b",
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    dot: "bg-amber-400",
    b2c: [
      { id: 6, name: "Loan/Cash Applied" },
      { id: 7, name: "Loan/Cash Received" },
      { id: 11, name: "Subsidy Credited" },
    ],
    b2b: [
      { id: 3, name: "Payment Received" },
      { id: 5, name: "Bill & DCR Gen." },
    ],
    b2bNone: false,
    dashboard: ["Pending payments", "Receivables tracker", "Subsidy pipeline"],
  },
  {
    role: "WAREHOUSE",
    label: "Warehouse",
    hex: "#22c55e",
    bg: "bg-green-50",
    border: "border-green-200",
    text: "text-green-700",
    dot: "bg-green-500",
    b2c: [{ id: 8, name: "Material Dispatch" }],
    b2b: [
      { id: 2, name: "Stock Verified" },
      { id: 4, name: "Material Dispatched" },
      { id: 6, name: "Sent (Closed)" },
    ],
    b2bNone: false,
    dashboard: ["Ready to dispatch", "Stock levels", "Pending dispatch orders"],
  },
  {
    role: "INSTALL",
    label: "Installation",
    hex: "#a855f7",
    bg: "bg-purple-50",
    border: "border-purple-200",
    text: "text-purple-700",
    dot: "bg-purple-400",
    b2c: [{ id: 9, name: "Installation Done" }],
    b2b: [],
    b2bNone: true,
    dashboard: ["Assigned jobs", "Pending installations", "Completed this month"],
  },
  {
    role: "ADMIN",
    label: "Admin",
    hex: "#6366f1",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    text: "text-indigo-700",
    dot: "bg-indigo-500",
    b2cAll: true,
    b2bAll: true,
    b2c: [],
    b2b: [],
    b2bNone: false,
    dashboard: ["Full overview & bottlenecks", "All-role visibility + override", "Reports & analytics"],
  },
];

export default function DashboardPage() {
  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, Admin</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trendUp ? TrendingUp : TrendingDown;
          return (
            <Card key={stat.title}>
              <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium text-gray-500">{stat.title}</CardTitle>
                <div className={`rounded-full p-2 ${stat.iconBg}`}>
                  <Icon className={`h-4 w-4 ${stat.iconColor}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <TrendIcon
                    className={`h-4 w-4 ${stat.trendUp ? "text-success-600" : "text-danger-600"}`}
                  />
                  <span className={`text-sm font-medium ${stat.trendUp ? "text-success-600" : "text-danger-600"}`}>
                    {stat.trend}
                  </span>
                  <span className="text-xs text-gray-400">{stat.description}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Sales vs Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <SalesChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <ProfitChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
          </CardHeader>
          <CardContent>
            <TopProductsChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Status</CardTitle>
          </CardHeader>
          <CardContent>
            <PaymentStatusChart />
          </CardContent>
        </Card>
      </div>

      {/* Role Access Section */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-5">
          <div className="bg-indigo-100 rounded-lg p-2">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Role Access Control</h2>
            <p className="text-xs text-gray-500">Admin view — who handles which stages across both pipelines</p>
          </div>
        </div>

        {/* Role summary cards */}
        <div className="flex gap-2 flex-wrap mb-5">
          {ROLE_ACCESS.map((r) => (
            <div key={r.role} className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${r.border} ${r.bg}`}>
              <span className={`h-2 w-2 rounded-full ${r.dot}`} />
              <span className={`text-xs font-bold ${r.text}`}>{r.label}</span>
            </div>
          ))}
        </div>

        {/* B2C Matrix */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <GitBranch className="h-4 w-4 text-indigo-500" />
            <span className="text-sm font-bold text-gray-700">B2C Pipeline — 11 Stages</span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 font-bold text-gray-500 uppercase tracking-widest text-[10px] w-28 shrink-0">Role</th>
                  {[
                    [1,"Lead Rcvd"],[2,"Lead Conf."],[3,"Docs Rcvd"],[4,"Docs Verif."],[5,"PMS Portal"],
                    [6,"Loan Appl."],[7,"Loan Rcvd"],[8,"Dispatch"],[9,"Install"],[10,"Clearance"],[11,"Subsidy"],
                  ].map(([id, short]) => (
                    <th key={id} className="px-2 py-3 text-center font-semibold text-gray-400 text-[10px] min-w-[70px]">
                      <div className="text-gray-400 font-bold mb-0.5">S{id}</div>
                      <div className="text-gray-500 font-medium leading-tight">{short}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROLE_ACCESS.map((r, ri) => (
                  <tr key={r.role} className={`border-b border-gray-50 last:border-0 ${ri % 2 === 0 ? "" : "bg-gray-50/40"}`}>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${r.dot} shrink-0`} />
                        <span className={`font-bold text-[11px] ${r.text}`}>{r.role}</span>
                      </div>
                    </td>
                    {[1,2,3,4,5,6,7,8,9,10,11].map((stageId) => {
                      const owns = r.b2cAll || r.b2c.some(s => s.id === stageId);
                      return (
                        <td key={stageId} className="px-2 py-2.5 text-center">
                          {owns ? (
                            <span
                              className="inline-flex items-center justify-center h-6 w-6 rounded-full text-white text-[10px] font-bold mx-auto"
                              style={{ backgroundColor: r.hex }}
                            >
                              {stageId}
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-gray-100 text-gray-300 text-[10px] mx-auto">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* B2B Matrix */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="h-4 w-4 text-green-600" />
            <span className="text-sm font-bold text-gray-700">B2B Pipeline — 6 Stages</span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 font-bold text-gray-500 uppercase tracking-widest text-[10px] w-28 shrink-0">Role</th>
                  {[
                    [1,"Order Rcvd"],[2,"Stock Verif."],[3,"Payment"],[4,"Dispatch"],[5,"Bill & DCR"],[6,"Sent"],
                  ].map(([id, short]) => (
                    <th key={id} className="px-3 py-3 text-center font-semibold text-gray-400 text-[10px] min-w-[80px]">
                      <div className="text-gray-400 font-bold mb-0.5">S{id}</div>
                      <div className="text-gray-500 font-medium leading-tight">{short}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROLE_ACCESS.map((r, ri) => (
                  <tr key={r.role} className={`border-b border-gray-50 last:border-0 ${ri % 2 === 0 ? "" : "bg-gray-50/40"}`}>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${r.dot} shrink-0`} />
                        <span className={`font-bold text-[11px] ${r.text}`}>{r.role}</span>
                      </div>
                    </td>
                    {[1,2,3,4,5,6].map((stageId) => {
                      const owns = r.b2bAll || r.b2b.some(s => s.id === stageId);
                      return (
                        <td key={stageId} className="px-3 py-2.5 text-center">
                          {owns ? (
                            <span
                              className="inline-flex items-center justify-center h-6 w-6 rounded-full text-white text-[10px] font-bold mx-auto"
                              style={{ backgroundColor: r.hex }}
                            >
                              {stageId}
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-gray-100 text-gray-300 text-[10px] mx-auto">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dashboard focus per role */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <LayoutDashboard className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-bold text-gray-700">Dashboard Focus per Role</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {ROLE_ACCESS.map((r) => (
              <div key={r.role} className={`rounded-lg border ${r.border} ${r.bg} p-3`}>
                <div className="flex items-center gap-1.5 mb-2">
                  <span className={`h-2 w-2 rounded-full ${r.dot}`} />
                  <span className={`text-[11px] font-bold ${r.text}`}>{r.label}</span>
                </div>
                <ul className="space-y-1">
                  {r.dashboard.map((item, i) => (
                    <li key={i} className="text-[10px] text-gray-500 leading-tight flex items-start gap-1">
                      <span className="mt-1 shrink-0">·</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            {recentInvoices.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-gray-400">
                <FileText className="h-12 w-12 text-gray-300 mb-3" />
                <p className="text-sm">No invoices yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentInvoices.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{inv.id}</p>
                      <p className="text-xs text-gray-500">{inv.customer}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={statusVariant[inv.status]}>{inv.status}</Badge>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">{formatCurrency(inv.amount)}</p>
                        <p className="text-xs text-gray-400">{formatDate(inv.date)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock */}
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Items</CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockItems.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-gray-400">
                <AlertTriangle className="h-12 w-12 text-gray-300 mb-3" />
                <p className="text-sm">No low stock items</p>
              </div>
            ) : (
              <div className="space-y-3">
                {lowStockItems.map((item) => (
                  <div key={item.name} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">Min: {item.min} {item.unit}</p>
                    </div>
                    <Badge variant="danger" className="shrink-0">
                      {item.current} {item.unit} left
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
