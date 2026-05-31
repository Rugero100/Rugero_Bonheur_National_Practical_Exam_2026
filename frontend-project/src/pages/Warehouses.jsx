import { useEffect, useState } from "react";
import api from "../api/client.js";
import Alert from "../components/Alert.jsx";

const empty = { warehouseCode: "", warehouseName: "", warehouseLocation: "" };

export default function Warehouses() {
  const [form, setForm] = useState(empty);
  const [warehouses, setWarehouses] = useState([]);
  const [alert, setAlert] = useState({ message: "", type: "success" });
  const [loading, setLoading] = useState(false);

  async function load() {
    const { data } = await api.get("/warehouses");
    setWarehouses(data);
  }

  useEffect(() => {
    load();
  }, []);

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setAlert({ message: "", type: "success" });
    setLoading(true);
    try {
      await api.post("/warehouses", form);
      setAlert({ message: "Warehouse added successfully.", type: "success" });
      setForm(empty);
      load();
    } catch (err) {
      setAlert({
        message: err.response?.data?.message || "Failed to add warehouse.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <div className="card">
          <h2 className="mb-4 text-lg font-bold text-gray-800">Add Warehouse</h2>
          <Alert message={alert.message} type={alert.type} />
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <label className="label">Warehouse Code</label>
              <input name="warehouseCode" className="input" value={form.warehouseCode} onChange={onChange} required />
            </div>
            <div>
              <label className="label">Warehouse Name</label>
              <input name="warehouseName" className="input" value={form.warehouseName} onChange={onChange} required />
            </div>
            <div>
              <label className="label">Warehouse Location</label>
              <input name="warehouseLocation" className="input" value={form.warehouseLocation} onChange={onChange} required />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "Saving..." : "Save Warehouse"}
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-3">
        <div className="card overflow-hidden p-0">
          <div className="flex items-center justify-between p-5">
            <h2 className="text-lg font-bold text-gray-800">Warehouses</h2>
            <span className="text-sm text-gray-400">{warehouses.length} item(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="th">Code</th>
                  <th className="th">Name</th>
                  <th className="th">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {warehouses.map((w) => (
                  <tr key={w.warehouseCode} className="hover:bg-gray-50">
                    <td className="td font-medium">{w.warehouseCode}</td>
                    <td className="td">{w.warehouseName}</td>
                    <td className="td">{w.warehouseLocation}</td>
                  </tr>
                ))}
                {warehouses.length === 0 && (
                  <tr>
                    <td className="td text-gray-400" colSpan={3}>No warehouses yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
