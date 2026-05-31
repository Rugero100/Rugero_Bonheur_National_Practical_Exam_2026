import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const navItems = [
  { to: "/products", label: "Product" },
  { to: "/warehouses", label: "Warehouse" },
  { to: "/transactions", label: "Transactions" },
  { to: "/reports", label: "Reports" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? "bg-white text-brand" : "text-white/90 hover:bg-white/10"
    }`;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-brand text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-brand font-bold">
              SH
            </span>
            <div>
              <p className="text-base font-bold leading-tight">StockHub SMS</p>
              <p className="text-[11px] text-white/80 leading-tight">Stock Management System</p>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((n) => (
              <NavLink key={n.to} to={n.to} className={linkClass}>
                {n.label}
              </NavLink>
            ))}
            <span className="mx-2 hidden text-xs text-white/70 lg:inline">Hi, {user}</span>
            <button onClick={handleLogout} className="btn bg-white/15 text-white hover:bg-white/25 ml-1">
              Logout
            </button>
          </nav>

          {/* Mobile toggle */}
          <button
            className="rounded-lg p-2 hover:bg-white/10 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <div className="space-y-1.5">
              <span className="block h-0.5 w-6 bg-white"></span>
              <span className="block h-0.5 w-6 bg-white"></span>
              <span className="block h-0.5 w-6 bg-white"></span>
            </div>
          </button>
        </div>

        {/* Mobile nav */}
        {open && (
          <nav className="flex flex-col gap-1 px-4 pb-3 md:hidden">
            {navItems.map((n) => (
              <NavLink key={n.to} to={n.to} className={linkClass} onClick={() => setOpen(false)}>
                {n.label}
              </NavLink>
            ))}
            <button onClick={handleLogout} className="btn mt-1 bg-white/15 text-white hover:bg-white/25">
              Logout
            </button>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>

      <footer className="py-6 text-center text-xs text-gray-400">
        StockHub Ltd · Stock Management System · Kigali, Rwanda
      </footer>
    </div>
  );
}
