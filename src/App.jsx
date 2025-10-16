import React, { useEffect, useMemo, useState } from "react";
import api from "./api";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
} from "chart.js";
ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend);

// util kecil
const fmt = (n) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(
    Number(n || 0)
  );

const months = [
  { v: 1, l: "Jan" },
  { v: 2, l: "Feb" },
  { v: 3, l: "Mar" },
  { v: 4, l: "Apr" },
  { v: 5, l: "Mei" },
  { v: 6, l: "Jun" },
  { v: 7, l: "Jul" },
  { v: 8, l: "Agu" },
  { v: 9, l: "Sep" },
  { v: 10, l: "Okt" },
  { v: 11, l: "Nov" },
  { v: 12, l: "Des" },
];

function Navbar({ onLogout, authed }) {
  return (
    <div className="w-full border-b bg-white/70 backdrop-blur sticky top-0 z-10">
      <div className="max-w-6xl mx-auto flex items-center justify-between p-4">
        <div className="font-extrabold text-xl tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
            FinTrack
          </span>
        </div>
        {authed && (
          <button
            onClick={onLogout}
            className="px-3 py-1.5 rounded-lg border hover:bg-slate-100 text-sm transition-colors"
          >
            Logout
          </button>
        )}
      </div>
    </div>
  );
}

function AuthView({ onAuthed }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      if (isLogin) {
        const { data } = await api.post("/api/auth/login", {
          email: form.email,
          password: form.password,
        });
        localStorage.setItem("ft_token", data.token);
        onAuthed();
      } else {
        if (!form.name) return setErr("Nama wajib diisi.");
        await api.post("/api/auth/register", form);
        // auto login setelah register
        const { data } = await api.post("/api/auth/login", {
          email: form.email,
          password: form.password,
        });
        localStorage.setItem("ft_token", data.token);
        onAuthed();
      }
    } catch (e) {
      setErr(e?.response?.data?.error || "Terjadi kesalahan. Coba lagi.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md bg-white shadow rounded-xl p-6">
        <h1 className="text-xl font-semibold mb-4">{isLogin ? "Masuk" : "Daftar"} ke FinTrack</h1>
        {err && <div className="mb-3 text-sm text-red-600">{err}</div>}
        <form onSubmit={submit} className="space-y-3">
          {!isLogin && (
            <div>
              <label className="block text-sm mb-1">Nama</label>
              <input
                className="w-full border rounded-md px-3 py-2"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required={!isLogin}
              />
            </div>
          )}
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              className="w-full border rounded-md px-3 py-2"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              className="w-full border rounded-md px-3 py-2"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={6}
            />
          </div>
          <button className="w-full bg-black text-white rounded-md py-2 mt-2 hover:opacity-90">
            {isLogin ? "Masuk" : "Daftar"}
          </button>
        </form>
        <div className="mt-4 text-sm text-center">
          {isLogin ? (
            <>
              Belum punya akun?{" "}
              <button className="underline" onClick={() => setIsLogin(false)}>
                Daftar
              </button>
            </>
          ) : (
            <>
              Sudah punya akun?{" "}
              <button className="underline" onClick={() => setIsLogin(true)}>
                Masuk
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function AddTransaction({ onAdded }) {
  const [form, setForm] = useState({
    type: "expense",
    amount: "",
    category: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
  });
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setOk("");
    if (!form.amount) return setErr("Nominal tidak boleh kosong.");

    try {
      await api.post("/api/transactions", {
        type: form.type,
        amount: Number(form.amount),
        category: form.category,
        description: form.description,
        date: form.date,
      });
      setForm({ ...form, amount: "", category: "", description: "" });
      setOk("Transaksi berhasil ditambahkan ✅");
      onAdded?.();
      setTimeout(() => setOk(""), 1500);
    } catch (e) {
      setErr(e?.response?.data?.error || "Gagal menambah transaksi.");
    }
  };

  const baseInput =
    "border rounded-xl px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition";

  return (
    <form onSubmit={submit} className="grid sm:grid-cols-6 gap-3 items-end">
      <select
        className={`${baseInput} bg-white sm:col-span-1`}
        value={form.type}
        onChange={(e) => setForm({ ...form, type: e.target.value })}
      >
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>
      <input
        type="number"
        className={`${baseInput} sm:col-span-1`}
        placeholder="Nominal"
        value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
      />
      <input
        className={`${baseInput} sm:col-span-1`}
        placeholder="Kategori"
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
      />
      <input
        className={`${baseInput} sm:col-span-2`}
        placeholder="Deskripsi"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />
      <input
        type="date"
        className={`${baseInput} sm:col-span-1`}
        value={form.date}
        onChange={(e) => setForm({ ...form, date: e.target.value })}
      />

      {err && <div className="sm:col-span-6 text-sm text-red-600">{err}</div>}
      {ok && <div className="sm:col-span-6 text-sm text-green-600">{ok}</div>}

      <button
        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2 sm:col-span-6 shadow-md transition active:scale-[.99] focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
      >
        Tambah Transaksi
      </button>
    </form>
  );
}


function TransactionsTable({ items, page, limit, total, onPage }) {
  const totalPages = Math.max(1, Math.ceil((total || 0) / (limit || 10)));
  const money = (t) =>
    (t.type === "income" ? "+" : "-") +
    new Intl.NumberFormat("id-ID").format(Math.abs(Number(t.amount || 0)));

  return (
    <div className="border rounded-2xl overflow-hidden bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-slate-50/80">
          <tr>
            <th className="p-3 text-left">Tanggal</th>
            <th className="p-3 text-left">Tipe</th>
            <th className="p-3 text-left">Kategori</th>
            <th className="p-3 text-left">Deskripsi</th>
            <th className="p-3 text-right">Nominal</th>
          </tr>
        </thead>
        <tbody>
          {items.map((t) => (
            <tr key={t.ID} className="border-t hover:bg-slate-50/60 transition">
              <td className="p-3">{(t.date || t.Date || "").slice(0, 10)}</td>
              <td className="p-3">
                <span
                  className={
                    "px-2 py-1 rounded-full text-xs font-medium " +
                    (t.type === "income"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200")
                  }
                >
                  {t.type}
                </span>
              </td>
              <td className="p-3">{t.category}</td>
              <td className="p-3">{t.description}</td>
              <td
                className={
                  "p-3 text-right font-semibold " +
                  (t.type === "income" ? "text-emerald-600" : "text-rose-600")
                }
              >
                {money(t)}
              </td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr>
              <td className="p-6 text-center text-slate-500" colSpan={5}>
                Belum ada transaksi.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="flex items-center justify-between p-3">
        <div className="text-sm text-slate-600">
          Hal {page} dari {totalPages}
        </div>
        <div className="space-x-2">
          <button
            className="px-3 py-1.5 rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          >
            Prev
          </button>
          <button
            className="px-3 py-1.5 rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50"
            disabled={page >= totalPages}
            onClick={() => onPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}



function MonthlyChart({ year, month, refreshKey = 0 }) {
  const [report, setReport] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      setErr("");
      try {
        const { data } = await api.get("/api/reports/monthly", {
          params: { year, month },
        });
        setReport(data);
      } catch (e) {
        setErr(e?.response?.data?.error || "Gagal mengambil laporan.");
      }
    })();
  // ⬇️ tambahkan refreshKey sebagai dependency
  }, [year, month, refreshKey]);

  const chartData = useMemo(() => {
    if (!report) return null;
    return {
      labels: ["Income", "Expense", "Balance"],
      datasets: [
        {
          label: `${months.find((m) => m.v === Number(month))?.l} ${year}`,
          data: [report.total_income, report.total_expense, report.balance],
        },
      ],
    };
  }, [report, year, month]);

  if (err) return <div className="text-sm text-red-600">{err}</div>;
  if (!report) return <div className="text-sm text-slate-500">Memuat laporan…</div>;

  return (
    <div className="bg-white rounded-xl border p-4">
      <div className="font-semibold mb-2">Ringkasan Bulanan</div>
      <div className="grid sm:grid-cols-3 gap-3 mb-4">
        <StatCard label="Total Income" value={fmt(report.total_income)} />
        <StatCard label="Total Expense" value={fmt(report.total_expense)} />
        <StatCard label="Balance" value={fmt(report.balance)} />
      </div>
      <Line data={chartData} />
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="border rounded-2xl p-4 bg-white shadow-sm">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="font-semibold text-xl mt-1">{value}</div>
    </div>
  );
}

function Dashboard({ onLogout }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  // transaksi + pagination
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0 });
  const [err, setErr] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const fetchTx = async (page = 1) => {
    try {
      const { data } = await api.get("/api/transactions", {
        params: { page, limit: meta.limit },
      });
      setItems(data.data || []);
      setMeta(data.meta || { page, limit: 10, total: 0 });
    } catch (e) {
      setErr(e?.response?.data?.error || "Gagal mengambil transaksi.");
    }
  };

  useEffect(() => {
    fetchTx(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar onLogout={onLogout} authed />
      <div className="max-w-5xl mx-auto p-4 space-y-6">
        {/* Filter bulan */}
        <div className="bg-white border rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end sm:justify-between">
            <div className="flex gap-2">
              <select
                className="border rounded-md px-2 py-2"
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
              >
                {months.map((m) => (
                  <option key={m.v} value={m.v}>
                    {m.l}
                  </option>
                ))}
              </select>
              <input
                type="number"
                className="border rounded-md px-2 py-2 w-28"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              />
            </div>
            <div className="text-sm text-slate-600">
              Pilih bulan/tahun untuk ringkasan & grafik.
            </div>
          </div>
        </div>

        {/* Chart ringkasan */}
         <MonthlyChart year={year} month={month} refreshKey={refreshKey} />

        {/* Form tambah transaksi */}
        <div className="bg-white border rounded-xl p-4">
          <div className="font-semibold mb-3">Tambah Transaksi</div>
          <AddTransaction
            onAdded={() => {
              fetchTx(meta.page);
              setRefreshKey((k) => k + 1); // trigger MonthlyChart re-fetch
            }}
          />
        </div>

        {/* Tabel transaksi */}
        <div className="bg-white border rounded-xl p-4">
          <div className="font-semibold mb-3">Daftar Transaksi</div>
          {err && <div className="text-sm text-red-600 mb-2">{err}</div>}
          <TransactionsTable
            items={items}
            page={meta.page}
            limit={meta.limit}
            total={meta.total}
            onPage={(p) => fetchTx(p)}
          />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem("ft_token"));
  const logout = () => {
    localStorage.removeItem("ft_token");
    setAuthed(false);
  };
  return authed ? <Dashboard onLogout={logout} /> : <><Navbar authed={false} /><AuthView onAuthed={() => setAuthed(true)} /></>;
}
