import { useEffect, useState } from "react";
import api from "../api/client.js";
import Alert from "../components/Alert.jsx";

const empty = {
  productCode: "",
  productName: "",
  category: "",
  quantityInStock: "",
  unitPrice: "",
  supplierName: "",
  dateReceived: "",
};

export default function Products() {
  const [form, setForm] = useState(empty);
  const [products, setProducts] = useState([]);
  const [alert, setAlert] = useState({ message: "", type: "success" });
  const [loading, setLoading] = useState(false);

  async function load() {
    const { data } = await api.get("/products");
    setProducts(data);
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
      await api.post("/products", form);
      setAlert({ message: "Product added successfully.", type: "success" });
      setForm(empty);
      load();
    } catch (err) {
      setAlert({
        message: err.response?.data?.message || "Failed to add product.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Form (insert only) */}
      <div className="lg:col-span-2">
        <div className="card">
          <h2 className="mb-4 text-lg font-bold text-gray-800">Add Product</h2>
          <Alert message={alert.message} type={alert.type} />
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <label className="label">Product Code</label>
              <input name="productCode" className="input" value={form.productCode} onChange={onChange} required />
            </div>
            <div>
              <label className="label">Product Name</label>
              <input name="productName" className="input" value={form.productName} onChange={onChange} required />
            </div>
            <div>
              <label className="label">Category</label>
              <input name="category" className="input" value={form.category} onChange={onChange} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Quantity In Stock</label>
                <input type="number" min="0" name="quantityInStock" className="input" value={form.quantityInStock} onChange={onChange} required />
              </div>
              <div>
                <label className="label">Unit Price</label>
                <input type="number" min="0" step="0.01" name="unitPrice" className="input" value={form.unitPrice} onChange={onChange} required />
              </div>
            </div>
            <div>
              <label className="label">Supplier Name</label>
              <input name="supplierName" className="input" value={form.supplierName} onChange={onChange} required />
            </div>
            <div>
              <label className="label">Date Received</label>
              <input type="date" name="dateReceived" className="input" value={form.dateReceived} onChange={onChange} required />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "Saving..." : "Save Product"}
            </button>
          </form>
        </div>
      </div>

      {/* List */}
      <div className="lg:col-span-3">
        <div className="card overflow-hidden p-0">
          <div className="flex items-center justify-between p-5">
            <h2 className="text-lg font-bold text-gray-800">Products</h2>
            <span className="text-sm text-gray-400">{products.length} item(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="th">Code</th>
                  <th className="th">Name</th>
                  <th className="th">Category</th>
                  <th className="th">Qty</th>
                  <th className="th">Unit Price</th>
                  <th className="th">Supplier</th>
                  <th className="th">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p.productCode} className="hover:bg-gray-50">
                    <td className="td font-medium">{p.productCode}</td>
                    <td className="td">{p.productName}</td>
                    <td className="td">{p.category}</td>
                    <td className="td">{p.quantityInStock}</td>
                    <td className="td">{Number(p.unitPrice).toLocaleString()}</td>
                    <td className="td">{p.supplierName}</td>
                    <td className="td">{String(p.dateReceived).slice(0, 10)}</td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td className="td text-gray-400" colSpan={7}>No products yet.</td>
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
