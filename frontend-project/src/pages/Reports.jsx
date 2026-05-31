import { useEffect, useState } from "react";
import api from "../api/client.js";

const periods = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

function StatCard({ title, value, accent }) {
  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{title}</p>
      <p className={`mt-1 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

export default function Reports() {
  const [period, setPeriod] = useState("daily");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  async function load(p) {
    setLoading(true);
    try {
      const { data } = await api.get(`/reports?period=${p}`);
      setData(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(period);
  }, [period]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-gray-800">Inventory Reports</h2>
        <div className="inline-flex rounded-xl bg-gray-100 p-1">
          {periods.map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                period === p.key ? "bg-white text-brand shadow" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="text-sm text-gray-400">Loading report...</p>}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Stock In" value={data.summary.totalIn} accent="text-green-600" />
            <StatCard title="Total Stock Out" value={data.summary.totalOut} accent="text-amber-600" />
            <StatCard title="Available Stock" value={data.summary.totalAvailable} accent="text-brand" />
            <StatCard
              title="Stock Value (RWF)"
              value={Number(data.summary.totalStockValue).toLocaleString()}
              accent="text-gray-800"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Stock In by period */}
            <div className="card overflow-hidden p-0">
              <div className="p-5">
                <h3 className="text-base font-bold text-green-700">Stock In — {data.label} report</h3>
              </div>
              <ReportTable rows={data.stockIn} label={data.label} />
            </div>

            {/* Stock Out by period */}
            <div className="card overflow-hidden p-0">
              <div className="p-5">
                <h3 className="text-base font-bold text-amber-700">Stock Out — {data.label} report</h3>
              </div>
              <ReportTable rows={data.stockOut} label={data.label} />
            </div>
          </div>

          {/* Available stock snapshot */}
          <div className="card overflow-hidden p-0">
            <div className="p-5">
              <h3 className="text-base font-bold text-brand">Available Stock (current)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="th">Code</th>
                    <th className="th">Product</th>
                    <th className="th">Category</th>
                    <th className="th">Quantity</th>
                    <th className="th">Unit Price</th>
                    <th className="th">Stock Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.availableStock.map((p) => (
                    <tr key={p.productCode} className="hover:bg-gray-50">
                      <td className="td font-medium">{p.productCode}</td>
                      <td className="td">{p.productName}</td>
                      <td className="td">{p.category}</td>
                      <td className="td">{p.quantityInStock}</td>
                      <td className="td">{Number(p.unitPrice).toLocaleString()}</td>
                      <td className="td">{Number(p.stockValue).toLocaleString()}</td>
                    </tr>
                  ))}
                  {data.availableStock.length === 0 && (
                    <tr>
                      <td className="td text-gray-400" colSpan={6}>No products.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ReportTable({ rows, label }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-100">
        <thead className="bg-gray-50">
          <tr>
            <th className="th">{label}</th>
            <th className="th">Total Qty</th>
            <th className="th">Transactions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((r) => (
            <tr key={r.period} className="hover:bg-gray-50">
              <td className="td font-medium">{r.period}</td>
              <td className="td">{r.totalQuantity}</td>
              <td className="td">{r.transactions}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td className="td text-gray-400" colSpan={3}>No data for this period.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
