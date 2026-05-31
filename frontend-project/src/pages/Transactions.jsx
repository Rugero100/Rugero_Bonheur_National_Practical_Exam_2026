import { useEffect, useState } from "react";
import api from "../api/client.js";
import Alert from "../components/Alert.jsx";

const empty = {
  transactionDate: "",
  quantityMoved: "",
  transactionType: "IN",
  productCode: "",
  warehouseCode: "",
};

export default function Transactions() {
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [alert, setAlert] = useState({ message: "", type: "success" });
  const [loading, setLoading] = useState(false);

  async function load() {
    const [t, p, w] = await Promise.all([
      api.get("/transactions"),
      api.get("/products"),
      api.get("/warehouses"),
    ]);
    setTransactions(t.data);
    setProducts(p.data);
    setWarehouses(w.data);
  }

  useEffect(() => {
    load();
  }, []);

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function resetForm() {
    setForm(empty);
    setEditingId(null);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setAlert({ message: "", type: "success" });
    setLoading(true);
    try {
      if (editingId) {
        await api.put(`/transactions/${editingId}`, form);
        setAlert({ message: "Transaction updated successfully.", type: "success" });
      } else {
        await api.post("/transactions", form);
        setAlert({ message: "Transaction recorded successfully.", type: "success" });
      }
      resetForm();
      load();
    } catch (err) {
      setAlert({
        message: err.response?.data?.message || "Operation failed.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  function startEdit(t) {
    setEditingId(t.transactionId);
    setForm({
      transactionDate: String(t.transactionDate).slice(0, 10),
      quantityMoved: t.quantityMoved,
      transactionType: t.transactionType,
      productCode: t.productCode,
      warehouseCode: t.warehouseCode,
    });
    setAlert({ message: "", type: "success" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id) {
    if (!window.confirm("Delete this transaction? Stock will be adjusted back.")) return;
    try {
      await api.delete(`/transactions/${id}`);
      setAlert({ message: "Transaction deleted.", type: "success" });
      if (editingId === id) resetForm();
      load();
    } catch (err) {
      setAlert({
        message: err.response?.data?.message || "Failed to delete.",
        type: "error",
      });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <div className="card">
          <h2 className="mb-4 text-lg font-bold text-gray-800">
            {editingId ? "Update Transaction" : "Record Transaction"}
          </h2>
          <Alert message={alert.message} type={alert.type} />
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <label className="label">Product</label>
              <select name="productCode" className="input" value={form.productCode} onChange={onChange} required>
                <option value="">-- select product --</option>
                {products.map((p) => (
                  <option key={p.productCode} value={p.productCode}>
                    {p.productCode} — {p.productName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Warehouse</label>
              <select name="warehouseCode" className="input" value={form.warehouseCode} onChange={onChange} required>
                <option value="">-- select warehouse --</option>
                {warehouses.map((w) => (
                  <option key={w.warehouseCode} value={w.warehouseCode}>
                    {w.warehouseCode} — {w.warehouseName}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Type</label>
                <select name="transactionType" className="input" value={form.transactionType} onChange={onChange} required>
                  <option value="IN">Stock In</option>
                  <option value="OUT">Stock Out</option>
                </select>
              </div>
              <div>
                <label className="label">Quantity Moved</label>
                <input type="number" min="1" name="quantityMoved" className="input" value={form.quantityMoved} onChange={onChange} required />
              </div>
            </div>
            <div>
              <label className="label">Transaction Date</label>
              <input type="date" name="transactionDate" className="input" value={form.transactionDate} onChange={onChange} required />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1" disabled={loading}>
                {loading ? "Saving..." : editingId ? "Update" : "Save Transaction"}
              </button>
              {editingId && (
                <button type="button" className="btn-ghost" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="lg:col-span-3">
        <div className="card overflow-hidden p-0">
          <div className="flex items-center justify-between p-5">
            <h2 className="text-lg font-bold text-gray-800">Transactions</h2>
            <span className="text-sm text-gray-400">{transactions.length} record(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="th">Date</th>
                  <th className="th">Product</th>
                  <th className="th">Warehouse</th>
                  <th className="th">Type</th>
                  <th className="th">Qty</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.map((t) => (
                  <tr key={t.transactionId} className="hover:bg-gray-50">
                    <td className="td">{String(t.transactionDate).slice(0, 10)}</td>
                    <td className="td">{t.productName}</td>
                    <td className="td">{t.warehouseName}</td>
                    <td className="td">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        t.transactionType === "IN"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {t.transactionType}
                      </span>
                    </td>
                    <td className="td">{t.quantityMoved}</td>
                    <td className="td">
                      <div className="flex gap-2">
                        <button className="text-brand hover:underline" onClick={() => startEdit(t)}>
                          Edit
                        </button>
                        <button className="text-red-600 hover:underline" onClick={() => remove(t.transactionId)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td className="td text-gray-400" colSpan={6}>No transactions yet.</td>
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
