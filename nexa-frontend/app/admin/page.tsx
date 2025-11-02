"use client";
import React, { useState, useMemo } from "react";

// Single-file React prototype for the Nexa Admin UI
// - Tailwind CSS utility classes assumed available
// - Uses simple components and mock data to simulate UI and dummy functionality
// - Default export is the AdminApp component

// Icons (lucide-react style placeholders)
const Icon = ({ children }) => (
  <span className="inline-block w-5 h-5 text-slate-600">{children}</span>
);

const BellIcon = () => <Icon>🔔</Icon>;
const SearchIcon = () => <Icon>🔍</Icon>;
const UserIcon = () => <Icon>👤</Icon>;
const MenuIcon = () => <Icon>☰</Icon>;
const DatabaseIcon = () => <Icon>🗄️</Icon>;
const DashboardIcon = () => <Icon>📊</Icon>;
const UsersIcon = () => <Icon>🧑‍🤝‍🧑</Icon>;
const BookingIcon = () => <Icon>✈️</Icon>;
const SettingsIcon = () => <Icon>⚙️</Icon>;

// Simple mock datasets
const mockKPIs = {
  activeUsers: 1238,
  bookingsPerHour: 84,
  revenue: 6742,
  systemHealth: { cpu: 28, queue: 3 },
};

const mockProviders = Array.from({ length: 8 }).map((_, i) => ({
  id: `prov-${i + 1}`,
  name: `Provider ${String.fromCharCode(65 + i)}`,
  onTimePct: Math.round(70 + Math.random() * 25),
  rating: (3 + Math.random() * 2).toFixed(1),
  status: ["active", "suspended", "pending"][Math.floor(Math.random() * 3)],
}));

const mockUsers = Array.from({ length: 18 }).map((_, i) => ({
  id: `u-${i + 1}`,
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  role: i % 5 === 0 ? "provider" : "customer",
  status: ["active", "suspended"][Math.floor(Math.random() * 2)],
  lastActive: `${Math.floor(Math.random() * 24)}h ago`,
}));

const mockBookings = Array.from({ length: 24 }).map((_, i) => ({
  id: `BKG${1000 + i}`,
  customer: `User ${1 + (i % 12)}`,
  provider: `Provider ${String.fromCharCode(65 + (i % 6))}`,
  route: `City ${i % 6} ➜ City ${(i + 1) % 6}`,
  date: `2025-10-${(i % 28) + 1}`,
  status: ["confirmed", "cancelled", "refunded"][Math.floor(Math.random() * 3)],
  amount: Math.round(500 + Math.random() * 4500),
}));

// Reusable UI components
const Topbar = ({ onToggleNav, userName }) => {
  return (
    <header className="flex items-center justify-between gap-4 px-6 py-3 bg-white/60 backdrop-blur-md border-b">
      <div className="flex items-center gap-3">
        <button onClick={onToggleNav} className="p-2 rounded-md hover:bg-slate-100">
          <MenuIcon />
        </button>
        <h1 className="text-xl font-semibold">Nexa Admin</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <input
            placeholder="Search users, bookings..."
            className="w-96 px-4 py-2 rounded-full border bg-white text-sm shadow-sm"
          />
          <div className="absolute right-3 top-2.5 text-slate-400">
            <SearchIcon />
          </div>
        </div>

        <button className="p-2 rounded-md hover:bg-slate-100">
          <BellIcon />
        </button>

        <div className="flex items-center gap-3 px-3 py-1 rounded-full bg-slate-50 border">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold">{userName[0]}</div>
          <div className="text-sm">
            <div className="font-medium">{userName}</div>
            <div className="text-xs text-slate-500">Admin</div>
          </div>
        </div>
      </div>
    </header>
  );
};

const Sidebar = ({ collapsed, active, onNav }) => {
  const items = [
    { id: "dashboard", label: "Dashboard", icon: <DashboardIcon /> },
    { id: "users", label: "Users", icon: <UsersIcon /> },
    { id: "bookings", label: "Bookings", icon: <BookingIcon /> },
    { id: "query", label: "Query Runner", icon: <DatabaseIcon /> },
    { id: "transactions", label: "Transactions", icon: <DashboardIcon /> },
    { id: "analytics", label: "Analytics", icon: <DashboardIcon /> },
    { id: "settings", label: "Settings", icon: <SettingsIcon /> },
  ];

  return (
    <aside className={`h-full bg-slate-900 text-white ${collapsed ? "w-20" : "w-64"} transition-all`}>
      <div className="px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-md bg-amber-500 flex items-center justify-center font-semibold">N</div>
          {!collapsed && <div className="text-lg font-semibold">Nexa</div>}
        </div>

        <nav className="space-y-1">
          {items.map((it) => (
            <button
              key={it.id}
              onClick={() => onNav(it.id)}
              className={`flex items-center gap-3 w-full text-left px-3 py-2 rounded-md hover:bg-slate-800 ${active === it.id ? "bg-slate-800" : ""}`}
            >
              <div className="w-6">{it.icon}</div>
              {!collapsed && <span>{it.label}</span>}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
};

const KPI = ({ title, value, subtitle, children }) => (
  <div className="bg-white rounded-2xl p-4 shadow-sm">
    <div className="text-sm text-slate-500">{title}</div>
    <div className="mt-2 text-2xl font-semibold">{value}</div>
    {subtitle && <div className="text-xs text-slate-400 mt-1">{subtitle}</div>}
    {children}
  </div>
);

function SmallLineChart({ values = [10, 20, 15, 25, 30] }) {
  // Simple inline sparkline using SVG
  const max = Math.max(...values);
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${100 - (v / max) * 100}`).join(" ");
  return (
    <svg viewBox="0 0 100 100" className="w-full h-12 mt-2" preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const Dashboard = ({ onOpenUser }) => {
  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Welcome back, Admin</h2>
          <div className="text-sm text-slate-500">Last login: 2 hours ago</div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-7 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KPI title="Active Users" value={mockKPIs.activeUsers} subtitle="Growing" />
            <KPI title="Bookings Per Hour" value={mockKPIs.bookingsPerHour} subtitle="Realtime" />
            <KPI title="Revenue" value={`$${mockKPIs.revenue}`} subtitle="NTD" />
            <KPI title="System Health" value="OK" subtitle={`CPU ${mockKPIs.systemHealth.cpu}%`}>
              <div className="mt-2">
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div style={{ width: `${mockKPIs.systemHealth.cpu}%` }} className="h-2 bg-amber-400" />
                </div>
              </div>
            </KPI>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="font-semibold">Bookings Overview</div>
              <div className="text-sm text-slate-500">1d</div>
            </div>

            <div className="mt-4">
              <SmallLineChart values={[20, 30, 28, 35, 46, 60, 78]} />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="font-semibold">Recent Activity</div>
            </div>
            <ul className="mt-4 space-y-3">
              <li className="flex items-start gap-3">
                <div className="w-10 text-center pt-1">👤</div>
                <div>
                  <div className="text-sm font-medium">User login</div>
                  <div className="text-xs text-slate-500">2h ago — 192.168.1.10</div>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <div className="w-10 text-center pt-1">✅</div>
                <div>
                  <div className="text-sm font-medium">New provider approved</div>
                  <div className="text-xs text-slate-500">13h ago — Provider B</div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="font-semibold mb-4">Provider Performance</div>
            <div className="space-y-3">
              {mockProviders.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-slate-500">Rating {p.rating}</div>
                  </div>
                  <div className="w-56">
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-3 bg-amber-400" style={{ width: `${p.onTimePct}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="font-semibold mb-4">Quick Actions</div>
            <div className="flex flex-col gap-3">
              <button className="px-4 py-2 rounded-xl bg-amber-500 text-white hover:brightness-95">Create User</button>
              <button className="px-4 py-2 rounded-xl border">Approve Providers</button>
              <button className="px-4 py-2 rounded-xl border">Run Quick Report</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const UsersPage = ({ onOpenUser }) => {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filtered = useMemo(() => {
    return mockUsers.filter((u) => {
      const q = query.toLowerCase();
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });
  }, [query, roleFilter]);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold">Users & Providers</h2>
          <div className="text-sm text-slate-500">Search, view and manage user accounts</div>
        </div>

        <div className="flex items-center gap-3">
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-2 rounded-md border">
            <option value="all">All roles</option>
            <option value="customer">Customers</option>
            <option value="provider">Providers</option>
          </select>
          <button className="px-4 py-2 rounded-xl bg-amber-500 text-white">Create User</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <input placeholder="Search users" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full px-3 py-2 rounded-md border" />
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="text-slate-500 text-sm">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3">Last Active</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.role}</td>
                <td className="p-3">{u.status}</td>
                <td className="p-3">{u.lastActive}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <button onClick={() => onOpenUser(u)} className="px-3 py-1 rounded-md border text-sm">Inspect</button>
                    <button className="px-3 py-1 rounded-md border text-sm">Impersonate</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const UserPanel = ({ user, onClose }) => {
  if (!user) return null;
  return (
    <div className="fixed right-0 top-0 h-full w-full md:w-[560px] bg-white shadow-2xl p-6 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold">{user.name}</h3>
          <div className="text-sm text-slate-500">{user.email}</div>
        </div>
        <div>
          <button onClick={onClose} className="px-3 py-1 border rounded-md">Close</button>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div className="bg-slate-50 p-4 rounded-lg">
          <div className="text-sm text-slate-600">Profile</div>
          <div className="mt-2">Role: {user.role}</div>
          <div>Status: {user.status}</div>
        </div>

        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div className="font-semibold">Documents</div>
            <div className="text-sm text-slate-400">2 items</div>
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-sm">ID Proof</div>
              <div>
                <button className="px-2 py-1 border rounded-md text-sm">View</button>
                <button className="px-2 py-1 ml-2 bg-amber-500 text-white rounded-md text-sm">Verify</button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm">License</div>
              <div>
                <button className="px-2 py-1 border rounded-md text-sm">View</button>
                <button className="px-2 py-1 ml-2 bg-amber-500 text-white rounded-md text-sm">Reject</button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div className="font-semibold">Audit Trail</div>
          </div>
          <ul className="mt-3 text-sm text-slate-500 space-y-2">
            <li>2025-10-11 — Password reset by Admin</li>
            <li>2025-10-09 — Account suspended</li>
            <li>2025-09-21 — Created account</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

const BookingsPage = () => {
  const [filters, setFilters] = useState({ status: "all" });
  const filtered = mockBookings.filter((b) => (filters.status === "all" ? true : b.status === filters.status));

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold">Bookings</h2>
          <div className="text-sm text-slate-500">Search and manage bookings</div>
        </div>
        <div className="flex items-center gap-3">
          <select value={filters.status} onChange={(e) => setFilters({ status: e.target.value })} className="px-3 py-2 border rounded-md">
            <option value="all">All statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="text-slate-500 text-sm">
              <th className="p-3">Booking ID</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Provider</th>
              <th className="p-3">Route</th>
              <th className="p-3">Date</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="border-t">
                <td className="p-3">{b.id}</td>
                <td className="p-3">{b.customer}</td>
                <td className="p-3">{b.provider}</td>
                <td className="p-3">{b.route}</td>
                <td className="p-3">{b.date}</td>
                <td className="p-3">${b.amount}</td>
                <td className="p-3">{b.status}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <button className="px-3 py-1 border rounded-md text-sm">Inspect</button>
                    <button className="px-3 py-1 border rounded-md text-sm">Refund</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const QueryRunner = () => {
  const [sql, setSql] = useState("SELECT * FROM bookings LIMIT 100;");
  const [results, setResults] = useState(null);
  const run = () => {
    // dummy response generation
    setResults({ columns: ["id", "customer", "amount"], rows: mockBookings.slice(0, 8).map((b) => [b.id, b.customer, `$${b.amount}`]) });
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold">Query Runner</h2>
          <div className="text-sm text-slate-500">Run read-only queries (dummy)</div>
        </div>
        <div>
          <button onClick={run} className="px-4 py-2 bg-amber-500 text-white rounded-xl">Run</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <textarea value={sql} onChange={(e) => setSql(e.target.value)} className="min-h-[220px] p-4 rounded-lg border w-full font-mono" />

        <div className="bg-white rounded-lg p-4 border min-h-[220px]">
          <div className="font-semibold mb-2">Results</div>
          {!results ? (
            <div className="text-sm text-slate-500">No results yet — run a query.</div>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-slate-500">
                    {results.columns.map((c) => (
                      <th key={c} className="p-2">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.rows.map((r, i) => (
                    <tr key={i} className="border-t">
                      {r.map((c, j) => (
                        <td className="p-2" key={j}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TransactionsPage = () => {
  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Transactions</h2>
        <div className="text-sm text-slate-500">View global transaction history</div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="text-sm text-slate-500 mb-4">Recent transactions</div>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-slate-500">
              <th className="p-3">Txn ID</th>
              <th className="p-3">Booking</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {mockBookings.slice(0, 8).map((b) => (
              <tr key={b.id} className="border-t">
                <td className="p-3">TXN-{b.id}</td>
                <td className="p-3">{b.id}</td>
                <td className="p-3">${b.amount}</td>
                <td className="p-3">{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AnalyticsPage = () => {
  return (
    <div className="p-8">
      <h2 className="text-xl font-semibold mb-2">Analytics & Monitoring</h2>
      <div className="text-sm text-slate-500 mb-6">Live metrics and provider analytics</div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="text-sm text-slate-500">Active Users</div>
          <div className="mt-2 text-2xl font-semibold">{mockKPIs.activeUsers}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="text-sm text-slate-500">Bookings / minute</div>
          <div className="mt-2 text-2xl font-semibold">{Math.round(mockKPIs.bookingsPerHour / 60)}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="text-sm text-slate-500">System Alerts</div>
          <div className="mt-2 text-2xl font-semibold">0</div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-2xl p-6 shadow-sm">
        <div className="font-semibold mb-4">Provider Trends</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mockProviders.map((p) => (
            <div key={p.id} className="p-3 border rounded-lg">
              <div className="font-medium">{p.name}</div>
              <div className="text-sm text-slate-500">On-time {p.onTimePct}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SettingsPage = () => {
  return (
    <div className="p-8">
      <h2 className="text-xl font-semibold mb-2">Settings</h2>
      <div className="text-sm text-slate-500 mb-6">Team & role management, security</div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="font-semibold mb-4">Team</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <div className="font-medium">Admin users</div>
            <div className="text-sm text-slate-500 mt-2">Manage admin accounts and roles</div>
            <div className="mt-4">
              <button className="px-3 py-2 bg-amber-500 text-white rounded-md">Invite Admin</button>
            </div>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="font-medium">Security</div>
            <div className="text-sm text-slate-500 mt-2">MFA policies, password policy</div>
            <div className="mt-4">
              <button className="px-3 py-2 border rounded-md">Configure MFA</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Root app component simulating routing and slide-overs
export default function AdminApp() {
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState("dashboard");
  const [openUser, setOpenUser] = useState(null);
  const userName = "Admin User";

  const renderMain = () => {
    switch (active) {
      case "dashboard":
        return <Dashboard onOpenUser={(u) => setOpenUser({ name: "Example User", email: "ex@example.com" })} />;
      case "users":
        return <UsersPage onOpenUser={(u) => setOpenUser(u)} />;
      case "bookings":
        return <BookingsPage />;
      case "query":
        return <QueryRunner />;
      case "transactions":
        return <TransactionsPage />;
      case "analytics":
        return <AnalyticsPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <div className="p-8">Not found</div>;
    }
  };

  return (
    <div className="h-screen flex bg-slate-50 text-slate-700">
      <Sidebar collapsed={collapsed} active={active} onNav={(id) => setActive(id)} />
      <div className="flex-1 flex flex-col">
        <Topbar onToggleNav={() => setCollapsed((s) => !s)} userName={userName} />
        <main className="flex-1 overflow-auto">{renderMain()}</main>
      </div>

      {/* user slide-over */}
      {openUser && <UserPanel user={openUser} onClose={() => setOpenUser(null)} />}
    </div>
  );
}
