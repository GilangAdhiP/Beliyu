"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "../lib/supabase";

function NavIcon({ name }) {
  const paths = {
    Beranda: "M3 10l9-7 9 7v10h-6v-7H9v7H3z",
    Game: "M6 7h12c3 0 5 10 2 11-2 1-4-3-6-3h-4c-2 0-4 4-6 3C1 17 3 7 6 7z M6 11h4 M8 9v4 M16 10h.01 M19 13h.01",
    Bantuan:
      "M3 14v-2a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-3 M3 13h4v6H5a2 2 0 0 1-2-2z M21 13h-4v6h2a2 2 0 0 0 2-2z",
    Akun: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a8 8 0 0 1 16 0v2",
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function ComplaintBadge({ label }) {
  const color =
    label === "Selesai"
      ? "bg-green-100 text-green-800"
      : label === "Diproses"
        ? "bg-blue-100 text-blue-800"
        : "bg-amber-100 text-amber-900";
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${color}`}
    >
      {label}
    </span>
  );
}
function Status({ label }) {
  const color = /gagal|ditolak|dibatalkan/i.test(label)
    ? "bg-red-100 text-red-800"
    : /berhasil/i.test(label)
      ? "bg-green-100 text-green-800"
      : /kedaluwarsa/i.test(label)
        ? "bg-gray-200 text-gray-800"
        : /diproses|pemeriksaan/i.test(label)
          ? "bg-blue-100 text-blue-800"
          : "bg-amber-100 text-amber-800";
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${color}`}
    >
      {label}
    </span>
  );
}
function OrderSteps({ step }) {
  return (
    <ol
      aria-label="Tahapan pesanan"
      className="flex items-start gap-2 mb-5 text-center"
    >
      {["Pemesanan", "Pembayaran", "Selesai"].map((label, i) => (
        <li
          key={label}
          aria-current={step === i + 1 ? "step" : undefined}
          className="flex-1 min-w-0 text-xs text-gray-700"
        >
          <span
            className={`mx-auto mb-2 flex items-center justify-center w-8 h-8 rounded-full font-semibold ${step >= i + 1 ? "bg-orange-600 text-white" : "bg-gray-200 text-gray-700"}`}
          >
            {step > i + 1 ? "✓" : i + 1}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}

function PasswordField({ value, onChange, placeholder, label, autoComplete }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        required
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-label={label}
        className="w-full border border-gray-200 rounded-lg pl-3 pr-12 py-3 text-sm text-black placeholder:text-gray-500 outline-none focus:border-orange-400"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={`${visible ? "Sembunyikan" : "Lihat"} ${label}`}
        aria-pressed={visible}
        className="absolute right-0 top-0 h-full w-11 flex items-center justify-center text-black"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {visible && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </div>
  );
}

const favoritGameIds = [1, 2, 3, 4, 7];

const navItems = [
  { label: "Beranda", icon: "🏠" },
  { label: "Game", icon: "🎮" },
  { label: "Bantuan", icon: "🎧" },
  { label: "Akun", icon: "👤" },
];

const pembayaranMasukAwal = [];

const ADMIN_TABS = [
  { key: "Dashboard", label: "Dashboard", icon: "📊" },
  { key: "Produk", label: "Produk", icon: "🎮" },
  { key: "Pembayaran", label: "Transaksi", icon: "💳" },
  { key: "Komplain", label: "Komplain", icon: "💬" },
];

// Pagination lokal: filter terlebih dahulu, kemudian bagi data per halaman.
function usePagination(items, resetKey, defaultSize) {
  const [state, setState] = useState({
    key: resetKey,
    page: 1,
    size: defaultSize,
  });
  const size = state.size;
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(pages, state.key === resetKey ? state.page : 1);
  useEffect(() => {
    if (state.key !== resetKey || state.page !== page)
      setState({ key: resetKey, page, size });
  }, [resetKey, page, size, state.key, state.page]);
  return {
    items: items.slice((page - 1) * size, page * size),
    total,
    pages,
    page,
    size,
    setPage: (p) =>
      setState({ key: resetKey, page: Math.max(1, Math.min(pages, p)), size }),
    setSize: (n) => setState({ key: resetKey, page: 1, size: n }),
  };
}

function Pagination({ data }) {
  const { total, pages, page, size, setPage, setSize } = data;
  if (!total) return null;
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const numbers = Array.from(
    { length: Math.min(5, pages) },
    (_, i) => start + i,
  );
  const base =
    "rounded-lg border px-3 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed";
  return (
    <div className="mt-4 border-t border-gray-200 pt-4 space-y-3 text-black">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
        <span>
          Menampilkan {(page - 1) * size + 1}–{Math.min(page * size, total)}{" "}
          dari {total} data
        </span>
        <label className="flex items-center gap-2">
          Per halaman
          <select
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="border rounded-lg p-2 bg-white text-black"
          >
            {[5, 10, 20].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <nav
        aria-label="Navigasi halaman data"
        className="flex flex-wrap justify-center gap-1"
      >
        <button
          type="button"
          className={base}
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          aria-label="Halaman sebelumnya"
        >
          ‹
        </button>
        {numbers.map((n) => (
          <button
            type="button"
            key={n}
            aria-current={n === page ? "page" : undefined}
            className={`${base} ${n === page ? "bg-orange-500 text-white border-orange-500" : "bg-white text-black"}`}
            onClick={() => setPage(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className={base}
          disabled={page === pages}
          onClick={() => setPage(page + 1)}
          aria-label="Halaman selanjutnya"
        >
          ›
        </button>
      </nav>
    </div>
  );
}

export default function Home() {
  const [active, setActive] = useState("Beranda");
  const navKey = "beliyu-navigation-v1";
  const readNavigation = () => {
    try {
      return JSON.parse(sessionStorage.getItem(navKey) || "null");
    } catch {
      return null;
    }
  };
  const restoreNavigation = (id, admin) => {
    const saved = readNavigation();
    if (!saved || saved.owner !== (id || "guest") || saved.admin !== admin)
      return false;
    const pages = admin
      ? ["Admin"]
      : [
          "Beranda",
          "Game",
          "Favorit",
          "Bantuan",
          "AjukanKomplain",
          "Lacak",
          "Akun",
          "Daftar",
          "LupaPassword",
        ];
    if (!pages.includes(saved.page)) return false;
    setActive(saved.page);
    if (
      admin &&
      ["Dashboard", "Produk", "Pembayaran", "Komplain"].includes(
        saved.adminPage,
      )
    )
      setActiveAdminPage(saved.adminPage);
    if (
      saved.page === "Akun" &&
      id &&
      ["menu", "profile", "password", "complaints", "history"].includes(
        saved.accountPage,
      )
    )
      setAccountPage(saved.accountPage);
    if (saved.page === "Lacak") {
      setTrackMode(saved.mode === "complaint" ? "complaint" : "transaction");
      setTrackingBack(saved.back === "Akun" && id ? "Akun" : "Bantuan");
      if (
        id &&
        saved.mode === "complaint" &&
        typeof saved.ticket === "string" &&
        /^[0-9a-f-]{36}$/i.test(saved.ticket)
      )
        setTrackedTicketId(saved.ticket);
    }
    return true;
  };
  const [paymentBack, setPaymentBack] = useState("Detail");
  const [busy, setBusy] = useState(false);
  const authLock = useRef(false);
  const checkoutLock = useRef(false);
  const checkoutGeneration = useRef(0);
  const [creatingPayment, setCreatingPayment] = useState(false);
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState(null);
  const [dialogText, setDialogText] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const notify = (message) => setNotice(String(message));
  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      notify("Nomor berhasil disalin.");
    } catch {
      notify(
        "Tidak dapat menyalin otomatis. Salin nomor secara manual: " + code,
      );
    }
  };
  const ask = (message, prompt = false) =>
    new Promise((resolve) => {
      setDialogText("");
      setDialog({ message, prompt, resolve });
    });
  const closeDialog = (ok) => {
    const current = dialog;
    setDialog(null);
    current?.resolve(current.prompt ? (ok ? dialogText : null) : ok);
  };
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [active]);
  const navigate = (page) => {
    if (page !== "Lacak") setTrackedId(null);
    setSearchQuery("");
    setActive(page);
    window.scrollTo(0, 0);
  };
  const openComplaint = () => {
    setKategoriKomplain("");
    setKodeTransaksiKomplain("");
    setEmailKomplain("");
    setPesanKomplain("");
    setActive("AjukanKomplain");
  };
  const [accountPage, setAccountPage] = useState("menu");
  useEffect(() => {
    if (active !== "Akun") setAccountPage("menu");
  }, [active]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [selectedNominal, setSelectedNominal] = useState(null);
  const [userId, setUserId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [kodeTransaksi, setKodeTransaksi] = useState("");

  const [customerCount, setCustomerCount] = useState(null);
  const [profileName, setProfileName] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [customerReplies, setCustomerReplies] = useState({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userName, setUserName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authReady, setAuthReady] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [resetPassword, setResetPassword] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");

  const [trackingBack, setTrackingBack] = useState("Bantuan");
  const [trackMode, setTrackMode] = useState("transaction");
  const [trackCode, setTrackCode] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [trackedResult, setTrackedResult] = useState(null);
  const [trackingBusy, setTrackingBusy] = useState(false);
  const trackingGeneration = useRef(0);
  const setTrackedId = () => {
    trackingGeneration.current += 1;
    setTrackedResult(null);
    setTrackingBusy(false);
  };
  const [trackedTicketId, setTrackedTicketId] = useState(null);
  const [filterPay, setFilterPay] = useState("Semua");
  const [filterCS, setFilterCS] = useState("Semua");
  const [guestEmail, setGuestEmail] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [daftarKomplain, setDaftarKomplain] = useState([]);
  const complaintLock = useRef(false);
  const [complaintBusy, setComplaintBusy] = useState(false);
  const [complaintStatus, setComplaintStatus] = useState("loading");
  const [complaintRefresh, setComplaintRefresh] = useState(0);
  const mapComplaint = (c) => ({
    id: c.id,
    kodeKomplain: c.ticket_code,
    nama: c.name,
    email: c.email,
    kodeTransaksi: c.trx_id || "",
    kategori: c.category,
    pesan: c.message,
    status: c.status,
    customerId: c.customer_id,
    customerType: c.customer_type,
    fromServer: true,
    tanggal: new Date(c.created_at).toLocaleString("id-ID"),
    replies: (c.replies || []).map((r) => ({
      role: r.sender_role === "admin" ? "Admin" : "Pelanggan",
      text: r.message,
    })),
  });
  const [kategoriKomplain, setKategoriKomplain] = useState("");
  const [pesanKomplain, setPesanKomplain] = useState("");
  const [kodeTransaksiKomplain, setKodeTransaksiKomplain] = useState("");
  const [emailKomplain, setEmailKomplain] = useState("");
  const [draftTanggapan, setDraftTanggapan] = useState({});

  const [pembayaranMasuk, setPembayaranMasuk] = useState(pembayaranMasukAwal);
  const [historyStatus, setHistoryStatus] = useState("loading");
  const [historyAttempt, setHistoryAttempt] = useState(0);
  const [accountId, setAccountId] = useState(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => {
      const time = Date.now();
      setNow(time);
      setPembayaranMasuk((prev) =>
        prev.some(
          (p) =>
            ["pending", "unpaid"].includes(p.status) &&
            !p.simulation &&
            p.expiresAt &&
            p.expiresAt <= time,
        )
          ? prev.map((p) =>
              ["pending", "unpaid"].includes(p.status) &&
              !p.simulation &&
              p.expiresAt &&
              p.expiresAt <= time
                ? { ...p, status: "expired" }
                : p,
            )
          : prev,
      );
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const remaining = (p) => {
    const seconds = Math.max(
      0,
      Math.ceil((p.expiresAt - (now || Date.now())) / 1000),
    );
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  };
  const [activeAdminPage, setActiveAdminPage] = useState("Dashboard");
  useEffect(() => {
    if (!authReady || recovering) return;
    try {
      sessionStorage.setItem(
        navKey,
        JSON.stringify({
          owner: accountId || "guest",
          admin: isAdmin,
          page:
            active === "Pembayaran" || active === "Detail" ? "Game" : active,
          accountPage,
          adminPage: activeAdminPage,
          mode: trackMode,
          back: trackingBack,
          ticket:
            accountId &&
            !isAdmin &&
            active === "Lacak" &&
            trackMode === "complaint"
              ? trackedTicketId
              : null,
        }),
      );
    } catch {}
  }, [
    authReady,
    recovering,
    accountId,
    isAdmin,
    active,
    accountPage,
    activeAdminPage,
    trackMode,
    trackingBack,
    trackedTicketId,
  ]);
  useEffect(() => {
    if (
      !authReady ||
      !accountId ||
      isAdmin ||
      active !== "Lacak" ||
      trackMode !== "complaint" ||
      !trackedTicketId
    )
      return;
    const ticket = daftarKomplain.find(
      (c) => c.id === trackedTicketId && c.customerId === accountId,
    );
    if (ticket && !trackCode) setTrackCode(ticket.kodeKomplain);
  }, [
    authReady,
    accountId,
    isAdmin,
    active,
    trackMode,
    trackedTicketId,
    daftarKomplain,
    trackCode,
  ]);
  const [dashboardPeriod, setDashboardPeriod] = useState(7);

  // Riwayat server: RPC membatasi akses berdasarkan sesi Supabase.
  useEffect(() => {
    if (!authReady || !isLoggedIn || !accountId || recovering) return;
    let cancelled = false;
    let timer;
    const generation = checkoutGeneration.current;
    const valid = () => !cancelled && generation === checkoutGeneration.current;
    setHistoryStatus("loading");
    async function loadHistory() {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session?.user.id !== accountId)
          throw new Error("Session changed");
        const { data, error } = await supabase.rpc(
          isAdmin ? "admin_simulation_history" : "customer_simulation_history",
        );
        if (error || !Array.isArray(data)) throw new Error("History failed");
        const { data: current } = await supabase.auth.getSession();
        if (!valid() || current.session?.user.id !== accountId) return;
        const rows = data.map((p) => ({
          id: p.id,
          trxId: p.trx_id,
          gameId: p.game_id,
          nominalId: p.nominal_id,
          game: p.game_name || "Produk lama (tidak tercatat)",
          nominal: p.nominal_name || "Nominal tidak tercatat",
          gambar: p.game_image || "",
          harga: Number(p.amount),
          email: p.email || "",
          pemesan: isAdmin
            ? `${p.customer_name || "Guest"}${p.email ? ` (${p.email})` : ""}`
            : p.email || "Customer",
          userId: p.player_id || "",
          zoneId: p.zone_id || "",
          waktu: new Date(p.created_at).toLocaleString("id-ID"),
          createdAt: Date.parse(p.created_at),
          expiresAt: Date.parse(p.expires_at),
          status: p.status,
          simulation: true,
          fromHistory: true,
          paidAt: p.scanned_at ? Date.parse(p.scanned_at) : null,
        }));
        setPembayaranMasuk((prev) => {
          const old = new Map(prev.map((p) => [p.id, p]));
          const ids = new Set(rows.map((p) => p.id));
          return [
            ...rows.map((p) => {
              const local = old.get(p.id);
              if (p.status === "pending" && local?.status === "simulated_paid")
                return { ...p, status: local.status };
              return {
                ...p,
                qrCode: p.status === "pending" ? local?.qrCode : null,
                statusToken: p.status === "pending" ? local?.statusToken : null,
              };
            }),
            ...prev.filter((p) => !ids.has(p.id) && !p.fromHistory && !isAdmin),
          ].sort((a, b) => b.createdAt - a.createdAt);
        });
        setHistoryStatus("ready");
      } catch {
        if (valid()) setHistoryStatus("error");
      } finally {
        if (valid()) timer = setTimeout(loadHistory, 10000);
      }
    }
    loadHistory();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    authReady,
    isLoggedIn,
    isAdmin,
    accountId,
    recovering,
    active,
    accountPage,
    activeAdminPage,
    historyAttempt,
  ]);

  useEffect(() => {
    if (!authReady || !isLoggedIn || !accountId || recovering) return;
    let stopped = false,
      timer;
    const generation = checkoutGeneration.current;
    const valid = () => !stopped && generation === checkoutGeneration.current;
    async function load() {
      try {
        const { data: session } = await supabase.auth.getSession();
        if (session.session?.user.id !== accountId) throw new Error();
        const { data, error } = await supabase.rpc("complaint_history");
        const { data: current } = await supabase.auth.getSession();
        if (!valid() || current.session?.user.id !== accountId) return;
        if (error || !Array.isArray(data)) throw new Error();
        setDaftarKomplain(
          (isAdmin
            ? data
            : data.filter((c) => c.customer_id === accountId)
          ).map(mapComplaint),
        );
        setComplaintStatus("ready");
      } catch {
        if (valid()) setComplaintStatus("error");
      } finally {
        if (valid()) timer = setTimeout(load, 10000);
      }
    }
    load();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [authReady, isLoggedIn, isAdmin, accountId, recovering, complaintRefresh]);

  // ===== KELOLA PRODUK (GAME) =====
  const [games, setGames] = useState([]);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [catalogStatus, setCatalogStatus] = useState("loading");
  const [productBusy, setProductBusy] = useState(false);
  const productLock = useRef(false);
  const [modalProduk, setModalProduk] = useState(null); // null | { mode: "tambah" } | { mode: "edit", id }
  const [formNamaGame, setFormNamaGame] = useState("");
  const [formPublisherGame, setFormPublisherGame] = useState("");
  const [formGambarGame, setFormGambarGame] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);
  const chooseProductImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5242880 ||
      !file.size
    ) {
      e.target.value = "";
      setImageFile(null);
      return notify("Pilih JPG, PNG, atau WEBP maksimal 5 MB.");
    }
    setImageFile(file);
  };
  const [formNumeric, setFormNumeric] = useState(false);
  const [formZone, setFormZone] = useState(false);
  const needsZone = (g) => g?.needsZone ?? g?.id === 1;
  const numericId = (g) => g?.numericId ?? [1, 2, 3, 4, 5].includes(g?.id);
  const [nominalByGame, setNominalByGame] = useState({});
  const [modalNominalGameId, setModalNominalGameId] = useState(null); // null = modal tertutup, kalau ada isinya = id game yang lagi dikelola
  const [editingNominalId, setEditingNominalId] = useState(null); // null = mode tambah, kalau ada isinya = mode edit
  const [formLabelNominal, setFormLabelNominal] = useState("");
  const [formHargaNominal, setFormHargaNominal] = useState("");

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    setCatalogStatus("loading");
    async function loadCatalog() {
      try {
        const [gameResult, nominalResult] = await Promise.all([
          (isAdmin
            ? supabase
                .from("games")
                .select(
                  "id,name,publisher,image,needs_zone,numeric_id,is_active",
                )
            : supabase
                .from("games")
                .select(
                  "id,name,publisher,image,needs_zone,numeric_id,is_active",
                )
                .eq("is_active", true)
          ).order("id"),
          (isAdmin
            ? supabase
                .from("nominals")
                .select("id,game_id,name,price,is_active")
            : supabase
                .from("nominals")
                .select("id,game_id,name,price,is_active")
                .eq("is_active", true)
          )
            .order("price")
            .order("id"),
        ]);
        if (gameResult.error || nominalResult.error)
          throw new Error("Catalog request failed");
        const mapped = gameResult.data.map((g) => ({
          id: Number(g.id),
          nama: g.name,
          publisher: g.publisher,
          gambar: g.image || "",
          needsZone: g.needs_zone,
          numericId: g.numeric_id,
          isActive: g.is_active,
        }));
        const grouped = Object.fromEntries(mapped.map((g) => [g.id, []]));
        for (const n of nominalResult.data) {
          const harga = Number(n.price);
          if (grouped[n.game_id] && Number.isSafeInteger(harga) && harga > 0)
            grouped[n.game_id].push({
              id: n.id,
              label: n.name,
              harga,
              isActive: n.is_active,
            });
        }
        if (cancelled) return;
        setGames(mapped);
        setNominalByGame(grouped);
        setCatalogStatus("ready");
      } catch {
        if (cancelled) return;
        setGames([]);
        setNominalByGame({});
        setCatalogStatus("error");
      }
    }
    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, [authReady, isLoggedIn, isAdmin, catalogAttempt]);

  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  // Harga favorit mengikuti data nominal yang sama dengan checkout.
  const favorit = favoritGameIds.flatMap((id) => {
    const game = games.find((g) => g.id === id && g.isActive);
    const nominal = nominalByGame[id]?.find((n) => n.isActive);
    if (!game || !nominal) return [];
    return [
      {
        id,
        nama: game.nama,
        desc: nominal.label,
        harga: `Rp ${nominal.harga.toLocaleString("id-ID")}`,
        game,
        nominal,
      },
    ];
  });

  const bukaDetailGame = (game, nominal = null) => {
    if (!nominalByGame[game.id]?.length)
      return notify("Paket nominal belum tersedia.");
    setSelectedGame(game);
    setSelectedNominal(nominal);
    setUserId("");
    setZoneId("");
    setGuestEmail("");
    setActive("Detail");
  };

  const payLabel = (p) =>
    ({
      unpaid: "Menunggu pembayaran",
      pending: "Menunggu pembayaran",
      expired: "Pembayaran kedaluwarsa",
      approved: "Pembayaran berhasil",
      simulated_paid: "Konfirmasi berhasil",
      rejected: "Pembayaran ditolak",
      review: "Pembayaran dalam pemeriksaan ulang",
    })[p.status];
  const topLabel = (p) =>
    p.simulation
      ? p.status === "simulated_paid"
        ? "Pengujian QR selesai"
        : p.status === "expired"
          ? "Dibatalkan"
          : "Menunggu konfirmasi QR"
      : ["rejected", "expired"].includes(p.status)
        ? "Dibatalkan"
        : p.status === "review"
          ? "Menunggu pemeriksaan pembayaran"
          : p.status !== "approved"
            ? "Menunggu pembayaran"
            : {
                processing: "Sedang diproses",
                done: "Top up berhasil",
                failed: "Top up gagal",
                review: "Dalam pemeriksaan ulang",
              }[p.topStatus] || "Sedang diproses";
  const owner = (p) =>
    (p.email || p.pemesan.replace(/^Guest \(|\)$/g, "")).trim().toLowerCase();
  const transactions = pembayaranMasuk
    .filter(
      (p) =>
        isLoggedIn &&
        !isAdmin &&
        (p.fromHistory || p.localCustomerId === accountId),
    )
    .map((p) => ({ ...p, kodeTransaksi: p.trxId, tanggal: p.waktu }));
  const tracked =
    trackedResult &&
    trackedResult.account === accountId &&
    trackedResult.order.trxId === trackCode.trim().toUpperCase() &&
    (isLoggedIn ||
      trackedResult.order.email === trackEmail.trim().toLowerCase())
      ? {
          ...trackedResult.order,
          status:
            trackedResult.order.status === "pending" &&
            trackedResult.order.expiresAt <= now
              ? "expired"
              : trackedResult.order.status,
        }
      : null;
  const resumableTracking =
    tracked &&
    pembayaranMasuk.find(
      (p) =>
        p.trxId === tracked.trxId &&
        p.statusToken &&
        p.qrCode &&
        p.status === "pending",
    );
  useEffect(() => {
    if (active !== "Lacak" || trackMode !== "transaction") setTrackedId(null);
  }, [active, trackMode]);
  const lookupTransaction = async (code, inputEmail) => {
    if (!authReady || isAdmin) return;
    const trxId = code.trim().toUpperCase();
    const email = inputEmail.trim().toLowerCase();
    setTrackedId(null);
    if (!/^BLY-SIM-[A-F0-9]{32}$/.test(trxId))
      return notify(
        "Masukkan kode transaksi dengan format BLY-SIM yang valid.",
      );
    if (
      !isLoggedIn &&
      (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    )
      return notify("Email tidak valid.");
    const request = trackingGeneration.current;
    const generation = checkoutGeneration.current;
    const valid = () =>
      request === trackingGeneration.current &&
      generation === checkoutGeneration.current;
    setTrackingBusy(true);
    try {
      let row;
      if (isLoggedIn) {
        const { data: before } = await supabase.auth.getSession();
        if (!valid()) return;
        if (!accountId || before.session?.user.id !== accountId)
          throw new Error("Silakan login ulang.");
        const { data, error } = await supabase.rpc(
          "customer_track_simulation",
          { p_trx_id: trxId },
        );
        const { data: after } = await supabase.auth.getSession();
        if (!valid()) return;
        if (after.session?.user.id !== accountId)
          throw new Error("Silakan login ulang.");
        if (error)
          throw new Error("Gagal melacak transaksi. Silakan coba lagi.");
        row = Array.isArray(data) ? data[0] : data;
      } else {
        const response = await fetch("/api/pembayaran-simulasi/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ trxId, email }),
        });
        const result = await response.json();
        if (!response.ok || !result.success)
          throw new Error(result.message || "Gagal melacak transaksi.");
        row = result.data;
      }
      if (!valid()) return;
      if (!row || row.trx_id !== trxId)
        throw new Error("Transaksi tidak ditemukan.");
      setTrackedResult({
        account: accountId,
        order: {
          id: row.id,
          trxId: row.trx_id,
          gameId: row.game_id,
          nominalId: row.nominal_id,
          game: row.game_name || "Produk lama",
          nominal: row.nominal_name || "Nominal tidak tercatat",
          gambar: row.game_image || "",
          harga: Number(row.amount),
          email: (row.email || email).toLowerCase(),
          pemesan: row.email || email,
          userId: row.player_id || "",
          zoneId: row.zone_id || "",
          waktu: new Date(row.created_at).toLocaleString("id-ID"),
          createdAt: Date.parse(row.created_at),
          expiresAt: Date.parse(row.expires_at),
          status: row.status,
          simulation: true,
          paidAt: row.scanned_at ? Date.parse(row.scanned_at) : null,
        },
      });
    } catch (error) {
      if (valid()) notify(error.message || "Gagal melacak transaksi.");
    } finally {
      if (valid()) setTrackingBusy(false);
    }
  };
  const bukaPembayaran = async () => {
    if (!bisaLanjutBayar || checkoutLock.current || !authReady || isAdmin)
      return;
    checkoutLock.current = true;
    setCreatingPayment(true);
    const generation = checkoutGeneration.current;
    const email = emailBukti.trim().toLowerCase();
    try {
      const existing = pembayaranMasuk.find(
        (p) =>
          p.statusToken &&
          (p.localCustomerId || null) === (isLoggedIn ? accountId : null) &&
          p.email === email &&
          p.gameId === selectedGame.id &&
          p.nominalId === selectedNominal.id &&
          p.userId === userId.trim() &&
          p.zoneId === (needsZone(selectedGame) ? zoneId.trim() : "") &&
          p.harga === selectedNominal.harga &&
          p.status === "pending" &&
          p.expiresAt > Date.now(),
      );
      if (existing) {
        setKodeTransaksi(existing.trxId);
        setPaymentBack("Detail");
        setActive("Pembayaran");
        return;
      }
      const headers = { "Content-Type": "application/json" };
      if (isLoggedIn) {
        const { data, error } = await supabase.auth.getSession();
        if (
          error ||
          !data.session ||
          data.session.user.email?.toLowerCase() !== email
        )
          throw new Error("Silakan login ulang.");
        headers.Authorization = `Bearer ${data.session.access_token}`;
      }
      const response = await fetch("/api/pembayaran-simulasi/create", {
        method: "POST",
        headers,
        cache: "no-store",
        body: JSON.stringify({
          gameId: selectedGame.id,
          nominalId: selectedNominal.id,
          email,
          playerId: userId.trim(),
          zoneId: needsZone(selectedGame) ? zoneId.trim() : null,
        }),
      });
      const data = await response.json().catch(() => null);
      if (generation !== checkoutGeneration.current) return;
      if (!response.ok || !data?.success || !data.simulation)
        throw new Error(
          data?.error || `API pembayaran gagal (${response.status}).`,
        );
      if (data.amount !== selectedNominal.harga)
        throw new Error(
          "Harga database berbeda. Periksa katalog sebelum melanjutkan.",
        );
      if (
        !/^data:image\/png;base64,/.test(data.qrCode || "") ||
        !/^[a-f0-9]{64}$/.test(data.statusToken || "")
      )
        throw new Error("Respons QR tidak valid.");
      const time = Date.now();
      setPembayaranMasuk((prev) => [
        {
          id: data.paymentId,
          trxId: data.trxId,
          game: data.game,
          gameId: selectedGame.id,
          nominalId: selectedNominal.id,
          gambar: selectedGame.gambar,
          nominal: data.nominal,
          harga: data.amount,
          email,
          pemesan: isLoggedIn ? email : `Guest (${email})`,
          localCustomerId: isLoggedIn ? accountId : null,
          userId: userId.trim(),
          zoneId: needsZone(selectedGame) ? zoneId.trim() : "",
          waktu: new Date(time).toLocaleString("id-ID"),
          createdAt: time,
          status: "pending",
          expiresAt: time + data.expiresIn * 1000,
          simulation: true,
          qrCode: data.qrCode,
          statusToken: data.statusToken,
        },
        ...prev,
      ]);
      setKodeTransaksi(data.trxId);
      setPaymentBack("Detail");
      setActive("Pembayaran");
    } catch (error) {
      if (generation === checkoutGeneration.current)
        notify(error.message || "Gagal membuat QR.");
    } finally {
      checkoutLock.current = false;
      setCreatingPayment(false);
    }
  };
  const entriPembayaranIni = pembayaranMasuk.find(
    (p) => p.trxId === kodeTransaksi,
  );
  const pollingToken = entriPembayaranIni?.statusToken;
  const pollingStatus = entriPembayaranIni?.status;
  useEffect(() => {
    if (active !== "Pembayaran" || !pollingToken || pollingStatus !== "pending")
      return;
    let stopped = false;
    let timer;
    const controller = new AbortController();
    async function poll() {
      try {
        const response = await fetch("/api/pembayaran-simulasi/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: pollingToken }),
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json();
        if (stopped) return;
        if (
          response.ok &&
          data.success &&
          data.simulation &&
          ["simulated_paid", "expired"].includes(data.status)
        ) {
          setPembayaranMasuk((prev) =>
            prev.map((p) =>
              p.trxId === kodeTransaksi && p.statusToken === pollingToken
                ? { ...p, status: data.status, qrCode: null, statusToken: null }
                : p,
            ),
          );
          return;
        }
      } catch {
        /* Retry transient connection errors. */
      }
      if (!stopped) timer = setTimeout(poll, 3000);
    }
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [active, kodeTransaksi, pollingToken, pollingStatus]);
  const trackedTicket = daftarKomplain.find(
    (c) =>
      c.id === trackedTicketId &&
      (!isLoggedIn || (c.fromServer && c.customerId === accountId)) &&
      c.email.trim().toLowerCase() ===
        (isLoggedIn ? loginEmail : trackEmail).trim().toLowerCase(),
  );
  const guestComplaintRequest = async (payload) => {
    const response = await fetch("/api/komplain-guest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok || !result.data)
      throw new Error(
        result.message || result.error || "Proses komplain gagal.",
      );
    return result.data;
  };
  const guestComplaintAction = async (work) => {
    if (!authReady || isLoggedIn || complaintLock.current) return;
    complaintLock.current = true;
    setComplaintBusy(true);
    const generation = checkoutGeneration.current;
    const valid = () => generation === checkoutGeneration.current;
    try {
      await work(valid);
    } catch (error) {
      if (valid()) notify(error.message || "Proses komplain gagal.");
    } finally {
      complaintLock.current = false;
      setComplaintBusy(false);
    }
  };
  const readGuestComplaint = async (ticketCode, email) => {
    const data = await guestComplaintRequest({
      action: "track",
      ticketCode,
      email,
    });
    return mapComplaint({
      ...data,
      email,
      customer_type: "guest",
      customer_id: null,
    });
  };
  const replyGuest = async (ticket, text) => {
    const message = text?.trim();
    if (!message || message.length > 5000 || ticket.status === "Selesai")
      return;
    await guestComplaintAction(async (valid) => {
      await guestComplaintRequest({
        action: "reply",
        ticketCode: ticket.kodeKomplain,
        email: ticket.email,
        message,
      });
      if (!valid()) return;
      notify("Balasan berhasil dikirim.");
      const updated = await readGuestComplaint(
        ticket.kodeKomplain,
        ticket.email,
      );
      if (valid())
        setDaftarKomplain((prev) => [
          updated,
          ...prev.filter((c) => c.id !== updated.id),
        ]);
    });
  };
  const trackOrder = async (e) => {
    e.preventDefault();
    if (isLoggedIn && !isAdmin && trackMode === "complaint") {
      setTrackedTicketId(null);
      setTrackedId(null);
      await customerComplaintAction(async (valid) => {
        const { data, error } = await supabase.rpc("track_complaint", {
          p_ticket_code: trackCode.trim().toUpperCase(),
          p_email: loginEmail.trim().toLowerCase(),
        });
        if (error) throw error;
        if (!data?.length) throw new Error("Tiket komplain tidak ditemukan.");
        const rows = await readCustomerComplaints();
        const ticket = rows.find((c) => c.id === data[0].id);
        if (!ticket) throw new Error("Tiket komplain tidak ditemukan.");
        if (await valid()) {
          setDaftarKomplain(rows);
          setTrackedTicketId(ticket.id);
        }
      });
      return;
    }
    if (!isLoggedIn && trackMode === "complaint") {
      setTrackedTicketId(null);
      setTrackedId(null);
      setDaftarKomplain([]);
      const email = trackEmail.trim().toLowerCase();
      const ticketCode = trackCode.trim().toUpperCase();
      await guestComplaintAction(async (valid) => {
        const ticket = await readGuestComplaint(ticketCode, email);
        if (valid()) {
          setDaftarKomplain([ticket]);
          setTrackedTicketId(ticket.id);
        }
      });
      return;
    }
    if (trackMode === "transaction") {
      setTrackedTicketId(null);
      await lookupTransaction(trackCode, isLoggedIn ? loginEmail : trackEmail);
    }
  };
  const openHelpTracking = (mode) => {
    setTrackingBack("Bantuan");
    setTrackMode(mode);
    setTrackCode("");
    setTrackEmail("");
    setTrackedId(null);
    setTrackedTicketId(null);
    setActive("Lacak");
  };
  const openTracked = (p) => {
    setTrackingBack(
      active === "Pembayaran"
        ? "Pembayaran"
        : active === "Akun"
          ? "Akun"
          : "Bantuan",
    );
    setTrackMode("transaction");
    setTrackedTicketId(null);
    setTrackCode(p.trxId);
    setTrackEmail(owner(p));
    setActive("Lacak");
    void lookupTransaction(p.trxId, owner(p));
  };
  // Authentication is handled by Supabase; role is read from profiles.
  const applyUser = async (user, valid = () => true, restore = false) => {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("name, role")
      .eq("id", user.id)
      .single();
    if (error || !profile) throw new Error("Profil akun belum tersedia.");
    if (!valid()) return;
    const admin = profile.role === "admin";
    setTrackedId(null);
    setDaftarKomplain([]);
    setTrackedTicketId(null);
    setComplaintStatus("loading");
    setAccountId(user.id);
    setLoginEmail(user.email || "");
    setUserName(profile.name);
    setProfileName(profile.name);
    setIsAdmin(admin);
    setIsLoggedIn(true);
    setAccountPage("menu");
    setActiveAdminPage("Dashboard");
    if (!restore || !restoreNavigation(user.id, admin))
      setActive(admin ? "Admin" : "Beranda");
    if (admin) {
      const { count, error: countError } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "customer");
      if (valid()) setCustomerCount(countError ? null : count);
    }
  };
  useEffect(() => {
    let alive = true;
    let generation = 0;
    let timer;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        !["INITIAL_SESSION", "SIGNED_OUT", "PASSWORD_RECOVERY"].includes(event)
      )
        return;
      const current = ++generation;
      clearTimeout(timer);
      if (event === "SIGNED_OUT") {
        clearAccount();
        setRecovering(false);
        setAuthReady(true);
        return;
      }
      if (event === "PASSWORD_RECOVERY") {
        clearAccount();
        setRecovering(true);
        setActive("ResetPassword");
        setAuthReady(true);
        return;
      }
      timer = setTimeout(async () => {
        try {
          if (session?.user) {
            await applyUser(
              session.user,
              () => alive && current === generation,
              true,
            );
          } else if (alive && current === generation) {
            restoreNavigation(null, false);
          }
        } catch {
          if (alive && current === generation)
            notify("Sesi tidak dapat dipulihkan. Silakan login ulang.");
        } finally {
          if (alive && current === generation) setAuthReady(true);
        }
      }, 0);
    });
    return () => {
      alive = false;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (authLock.current) return;
    authLock.current = true;
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword,
      });
      if (error || !data.user)
        return notify(
          "Login gagal. Periksa email, password, dan konfirmasi email.",
        );
      try {
        await applyUser(data.user);
      } catch (err) {
        await supabase.auth.signOut();
        throw err;
      }
      setLoginPassword("");
    } catch {
      notify("Login gagal. Periksa koneksi dan profil akun.");
    } finally {
      authLock.current = false;
      setBusy(false);
    }
  };
  const handleRegister = async (e) => {
    e.preventDefault();
    if (authLock.current) return;
    authLock.current = true;
    setBusy(true);
    try {
      const email = registerEmail.trim().toLowerCase();
      const name = registerName.trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return notify("Nama dan email valid wajib diisi.");
      if (registerPassword.length < 8)
        return notify("Password minimal 8 karakter.");
      if (registerPassword !== registerConfirmPassword)
        return notify("Konfirmasi password tidak cocok.");
      const { data, error } = await supabase.auth.signUp({
        email,
        password: registerPassword,
        options: { data: { name } },
      });
      if (error)
        return notify("Pendaftaran gagal. Periksa data atau coba lagi nanti.");
      setRegisterName("");
      setRegisterEmail("");
      setRegisterPassword("");
      setRegisterConfirmPassword("");
      if (data.session && data.user) {
        try {
          await applyUser(data.user);
        } catch (err) {
          await supabase.auth.signOut();
          throw err;
        }
      } else {
        setActive("Akun");
        notify("Periksa email untuk konfirmasi akun jika diperlukan.");
      }
    } catch {
      notify("Pendaftaran gagal. Silakan coba lagi.");
    } finally {
      authLock.current = false;
      setBusy(false);
    }
  };
  const saveProfile = async (e) => {
    e.preventDefault();
    if (!isLoggedIn || isAdmin || !profileName.trim()) return;
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) throw new Error();
      const { error } = await supabase
        .from("profiles")
        .update({ name: profileName.trim() })
        .eq("id", user.id)
        .select("id")
        .single();
      if (error) throw error;
      setUserName(profileName.trim());
      notify("Profil disimpan.");
    } catch {
      notify("Profil gagal disimpan.");
    }
  };
  const changePassword = async (e) => {
    e.preventDefault();
    if (authLock.current || !isLoggedIn || isAdmin) return;
    authLock.current = true;
    setBusy(true);
    try {
      if (newPassword.length < 8 || newPassword !== confirmNewPassword)
        return notify(
          "Password baru minimal 8 karakter dan konfirmasi harus sama.",
        );
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user || user.email !== loginEmail)
        return notify("Silakan login ulang.");
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: oldPassword,
      });
      if (verifyError)
        return notify("Password lama salah atau verifikasi gagal.");
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) return notify("Password gagal diubah.");
      setOldPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      notify("Password berhasil diubah.");
    } catch {
      notify("Proses gagal. Silakan coba lagi.");
    } finally {
      authLock.current = false;
      setBusy(false);
    }
  };
  const canReopen = (c) =>
    !daftarKomplain.some(
      (t) =>
        t.id !== c.id &&
        t.status !== "Selesai" &&
        t.email.trim().toLowerCase() === c.email.trim().toLowerCase() &&
        t.kodeTransaksi === c.kodeTransaksi &&
        t.kategori === c.kategori,
    );
  const readCustomerComplaints = async () => {
    const { data, error } = await supabase.rpc("complaint_history");
    if (error || !Array.isArray(data))
      throw new Error("Riwayat komplain gagal dimuat.");
    return data.filter((c) => c.customer_id === accountId).map(mapComplaint);
  };
  const customerComplaintAction = async (work) => {
    if (!isLoggedIn || isAdmin || !accountId || complaintLock.current) return;
    complaintLock.current = true;
    setComplaintBusy(true);
    const generation = checkoutGeneration.current;
    const valid = async () => {
      const { data } = await supabase.auth.getSession();
      return (
        generation === checkoutGeneration.current &&
        data.session?.user.id === accountId
      );
    };
    try {
      if (await valid()) await work(valid);
    } catch (error) {
      if (await valid()) notify(error.message || "Proses komplain gagal.");
    } finally {
      complaintLock.current = false;
      setComplaintBusy(false);
    }
  };
  const replyCustomer = async (id, text) => {
    const message = (text ?? customerReplies[id] ?? "").trim();
    const ticket = daftarKomplain.find(
      (c) => c.id === id && c.customerId === accountId,
    );
    if (
      !message ||
      message.length > 5000 ||
      !ticket ||
      ticket.status === "Selesai"
    )
      return;
    await customerComplaintAction(async (valid) => {
      const { error } = await supabase.rpc("customer_reply_complaint", {
        p_complaint_id: id,
        p_message: message,
      });
      if (error) throw error;
      if (await valid()) {
        setCustomerReplies((prev) => ({ ...prev, [id]: "" }));
        setComplaintRefresh((n) => n + 1);
        notify("Balasan berhasil dikirim.");
      }
    });
  };

  const handleKirimKomplain = async (e) => {
    e.preventDefault();
    if (isLoggedIn) {
      if (
        !kategoriKomplain ||
        !pesanKomplain.trim() ||
        pesanKomplain.trim().length > 5000
      )
        return notify("Lengkapi kategori dan pesan maksimal 5000 karakter.");
      await customerComplaintAction(async (valid) => {
        const { data, error } = await supabase.rpc("create_complaint", {
          p_trx_id: kodeTransaksiKomplain.trim().toUpperCase() || null,
          p_category: kategoriKomplain,
          p_message: pesanKomplain.trim(),
        });
        if (error) throw error;
        const c = Array.isArray(data) ? data[0] : data;
        if (!c?.id || !c.ticket_code)
          throw new Error("Respons komplain tidak valid.");
        if (!(await valid())) return;
        const ticket = mapComplaint({
          ...c,
          trx_id: kodeTransaksiKomplain.trim().toUpperCase(),
          replies: [],
        });
        setDaftarKomplain((prev) => [
          ticket,
          ...prev.filter((t) => t.id !== ticket.id),
        ]);
        setComplaintRefresh((n) => n + 1);
        setKategoriKomplain("");
        setPesanKomplain("");
        setKodeTransaksiKomplain("");
        setEmailKomplain("");
        setTrackMode("complaint");
        setTrackCode(c.ticket_code);
        setTrackEmail(loginEmail);
        setTrackedId(null);
        setTrackedTicketId(c.id);
        setTrackingBack("Bantuan");
        setActive("Lacak");
        notify(`Komplain berhasil dikirim!\nNomor Tiket: ${c.ticket_code}`);
      });
      return;
    }
    const email = emailKomplain.trim().toLowerCase();
    const trxId = kodeTransaksiKomplain.trim().toUpperCase();
    const message = pesanKomplain.trim();
    if (
      !email ||
      !trxId ||
      !kategoriKomplain ||
      !message ||
      message.length > 5000
    )
      return notify(
        "Lengkapi email, kode transaksi, kategori dan pesan maksimal 5000 karakter.",
      );
    await guestComplaintAction(async (valid) => {
      const data = await guestComplaintRequest({
        action: "create",
        email,
        trxId,
        name: "Guest",
        category: kategoriKomplain,
        message,
      });
      if (!valid()) return;
      setKategoriKomplain("");
      setPesanKomplain("");
      setKodeTransaksiKomplain("");
      setEmailKomplain("");
      setTrackMode("complaint");
      setTrackCode(data.ticket_code);
      setTrackEmail(email);
      setTrackedId(null);
      setTrackedTicketId(null);
      setTrackingBack("Bantuan");
      setActive("Lacak");
      notify(`Komplain berhasil dikirim!\nNomor Tiket: ${data.ticket_code}`);
      const ticket = await readGuestComplaint(data.ticket_code, email);
      if (valid()) {
        setDaftarKomplain([ticket]);
        setTrackedTicketId(ticket.id);
      }
    });
  };

  const deletedComplaint = (c) =>
    c?.customerType === "customer" && !c.customerId;
  const adminComplaintAction = async (work) => {
    if (!isAdmin || !accountId || complaintLock.current) return;
    complaintLock.current = true;
    setComplaintBusy(true);
    const generation = checkoutGeneration.current;
    const valid = async () => {
      const { data } = await supabase.auth.getSession();
      return (
        generation === checkoutGeneration.current &&
        data.session?.user.id === accountId
      );
    };
    try {
      if (await valid()) await work(valid);
    } catch (error) {
      if (await valid()) notify(error.message || "Proses komplain gagal.");
    } finally {
      complaintLock.current = false;
      setComplaintBusy(false);
    }
  };
  const handleBalasKomplain = async (id) => {
    const ticket = daftarKomplain.find((c) => c.id === id);
    if (!ticket || deletedComplaint(ticket) || ticket.status === "Selesai")
      return;
    const message = draftTanggapan[id]?.trim();
    if (!message || message.length > 5000)
      return notify("Tanggapan harus berisi 1–5000 karakter.");
    await adminComplaintAction(async (valid) => {
      const { error } = await supabase.rpc("admin_reply_complaint", {
        p_complaint_id: id,
        p_message: message,
      });
      if (error) throw error;
      if (await valid()) {
        setDraftTanggapan((prev) => ({ ...prev, [id]: "" }));
        setComplaintRefresh((n) => n + 1);
        notify("Tanggapan berhasil dikirim!");
      }
    });
  };
  const handleQuickReply = async (id, action) => {
    const ticket = daftarKomplain.find((c) => c.id === id);
    if (
      !ticket ||
      deletedComplaint(ticket) ||
      complaintLock.current ||
      ticket.status !== (action === "process" ? "Menunggu" : "Diproses")
    )
      return;
    await adminComplaintAction(async (valid) => {
      if (
        action === "resolve" &&
        !(await ask(
          "Pastikan masalah benar-benar telah ditangani. Selesaikan komplain ini?",
        ))
      )
        return;
      if (!(await valid())) return;
      const { error } = await supabase.rpc("admin_quick_reply_complaint", {
        p_complaint_id: id,
        p_action: action,
      });
      if (error) throw error;
      if (await valid()) {
        setComplaintRefresh((n) => n + 1);
        notify(
          action === "resolve"
            ? "Komplain selesai."
            : "Komplain sedang diproses.",
        );
      }
    });
  };
  const handleStatusKomplain = async (id, statusBaru) => {
    const ticket = daftarKomplain.find((c) => c.id === id);
    if (!ticket || deletedComplaint(ticket) || ticket.status === statusBaru)
      return;
    await adminComplaintAction(async (valid) => {
      const { error } = await supabase.rpc("admin_update_complaint_status", {
        p_complaint_id: id,
        p_new_status: statusBaru,
      });
      if (error) throw error;
      if (await valid()) {
        setComplaintRefresh((n) => n + 1);
        notify("Status komplain berhasil diperbarui.");
      }
    });
  };

  const clearAccount = () => {
    try {
      sessionStorage.removeItem(navKey);
    } catch {}
    setAccountPage("menu");
    setActiveAdminPage("Dashboard");
    setDeleteOpen(false);
    setDeletePassword("");
    setDeleteError("");
    checkoutGeneration.current += 1;
    setDraftTanggapan({});
    setModalProduk(null);
    setImageFile(null);
    setModalNominalGameId(null);
    setDialog(null);
    setNotice("");
    setCustomerCount(null);
    setPembayaranMasuk([]);
    setAccountId(null);
    setHistoryStatus("loading");
    setDaftarKomplain([]);
    setComplaintStatus("loading");
    setGames([]);
    setNominalByGame({});
    setCatalogStatus("loading");
    setCatalogAttempt((n) => n + 1);
    setGuestEmail("");
    setEmailKomplain("");
    setPesanKomplain("");
    setKodeTransaksiKomplain("");
    setKategoriKomplain("");
    setSelectedGame(null);
    setSelectedNominal(null);
    setUserId("");
    setZoneId("");
    setOldPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setProfileName("");
    setCustomerReplies({});
    setTrackedId(null);
    setTrackedTicketId(null);
    setTrackEmail("");
    setTrackCode("");
    setKodeTransaksi("");
    setIsLoggedIn(false);
    setIsAdmin(false);
    setUserName("");
    setLoginEmail("");
    setLoginPassword("");
    setActive("Beranda");
  };

  const handleLogout = async () => {
    if (authLock.current) return;
    const { error } = await supabase.auth.signOut();
    if (error) return notify("Logout gagal. Silakan coba lagi.");
    clearAccount();
  };
  const closeDeleteAccount = () => {
    if (authLock.current) return;
    setDeleteOpen(false);
    setDeletePassword("");
    setDeleteError("");
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (authLock.current || !isLoggedIn || isAdmin || !accountId) return;
    if (!deletePassword) {
      setDeleteError("Masukkan password akun Anda.");
      return;
    }
    authLock.current = true;
    setDeletingAccount(true);
    setDeleteError("");
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error || data.session?.user.id !== accountId) {
        setDeleteError("Sesi berubah. Silakan login ulang.");
        return;
      }
      const response = await fetch("/api/hapus-akun", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        cache: "no-store",
        body: JSON.stringify({ password: deletePassword }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        setDeleteError(result?.message || "Penghapusan akun gagal.");
        return;
      }
      // Akun sudah terhapus; jangan menyatakan penghapusan gagal jika logout gagal.
      let logoutFailed = false;
      try {
        const { error: logoutError } = await supabase.auth.signOut({
          scope: "local",
        });
        logoutFailed = Boolean(logoutError);
      } catch {
        logoutFailed = true;
      }
      clearAccount();
      setAccountPage("menu");
      notify(
        logoutFailed
          ? "Akun berhasil dihapus. Sesi lokal gagal dibersihkan sepenuhnya. Tutup halaman dan bersihkan data situs Beliyu sebelum login kembali."
          : "Akun berhasil dihapus secara permanen.",
      );
    } catch {
      setDeleteError(
        "Koneksi gagal. Status penghapusan belum dapat dipastikan. Periksa sesi sebelum mencoba kembali.",
      );
    } finally {
      setDeletePassword("");
      setDeletingAccount(false);
      authLock.current = false;
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (authLock.current) return;
    authLock.current = true;
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        forgotEmail.trim().toLowerCase(),
        { redirectTo: window.location.origin + "/" },
      );
      if (error) return notify("Permintaan reset gagal. Coba lagi nanti.");
      setForgotSent(true);
    } catch {
      notify("Koneksi gagal.");
    } finally {
      authLock.current = false;
      setBusy(false);
    }
  };
  const finishReset = async (e) => {
    e.preventDefault();
    if (!recovering || authLock.current) return;
    if (resetPassword.length < 8 || resetPassword !== resetConfirm)
      return notify("Password minimal 8 karakter dan konfirmasi harus sama.");
    authLock.current = true;
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: resetPassword,
      });
      if (error)
        return notify("Reset gagal. Minta tautan baru jika sesi kedaluwarsa.");
      setResetPassword("");
      setResetConfirm("");
      const { error: logoutError } = await supabase.auth.signOut();
      if (logoutError)
        return notify("Password diubah, tetapi logout gagal. Coba lagi.");
      setRecovering(false);
      setActive("Akun");
      notify("Password berhasil diubah. Silakan login.");
    } catch {
      notify("Proses gagal. Coba lagi.");
    } finally {
      authLock.current = false;
      setBusy(false);
    }
  };

  const bukaLupaPassword = () => {
    setForgotEmail("");
    setForgotSent(false);
    setActive("LupaPassword");
  };

  useEffect(() => {
    if (recovering && active !== "ResetPassword") setActive("ResetPassword");
  }, [recovering, active]);
  const emailBukti = isLoggedIn ? loginEmail : guestEmail;

  const bisaLanjutBayar =
    catalogStatus === "ready" &&
    selectedGame &&
    selectedNominal &&
    nominalByGame[selectedGame.id]?.some(
      (n) => n.id === selectedNominal.id && n.harga === selectedNominal.harga,
    ) &&
    Number.isSafeInteger(selectedNominal.harga) &&
    selectedNominal.harga > 0 &&
    /^[a-zA-Z0-9_ .#@-]{2,80}$/.test(userId.trim()) &&
    (!numericId(selectedGame) || /^\d+$/.test(userId.trim())) &&
    (!needsZone(selectedGame) || /^\d+$/.test(zoneId.trim())) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBukti.trim());

  const handleSearch = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (q.trim().length > 0 && active !== "Game") {
      setActive("Game");
    }
  };

  const filteredGames = games.filter((g) =>
    g.nama.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const bukaTambahProduk = () => {
    setImageFile(null);
    setFormNamaGame("");
    setFormPublisherGame("");
    setFormGambarGame("");
    setFormNumeric(false);
    setFormZone(false);
    setModalProduk({ mode: "tambah" });
  };

  const bukaEditProduk = (game) => {
    setImageFile(null);
    setFormNamaGame(game.nama);
    setFormPublisherGame(game.publisher);
    setFormGambarGame(game.gambar);
    setFormNumeric(numericId(game));
    setFormZone(needsZone(game));
    setModalProduk({ mode: "edit", id: game.id });
  };

  const tutupModalProduk = () => {
    if (!productLock.current) {
      setModalProduk(null);
      setImageFile(null);
    }
  };

  const mutateProduct = async (fn, args, done) => {
    if (!isAdmin || productLock.current || catalogStatus !== "ready") return;
    productLock.current = true;
    setProductBusy(true);
    try {
      const { error } = await supabase.rpc(fn, args);
      if (error) throw error;
      done?.();
      setCatalogStatus("loading");
      setCatalogAttempt((n) => n + 1);
      notify("Perubahan produk berhasil disimpan.");
    } catch {
      notify("Perubahan gagal disimpan. Periksa data dan koneksi.");
    } finally {
      productLock.current = false;
      setProductBusy(false);
    }
  };
  const simpanProduk = async (e) => {
    e.preventDefault();
    if (!isAdmin || productLock.current || catalogStatus !== "ready") return;
    if (
      !modalProduk ||
      !formNamaGame.trim() ||
      !formPublisherGame.trim() ||
      (!imageFile && !formGambarGame.trim())
    )
      return notify("Lengkapi data game dan gambar.");
    productLock.current = true;
    setProductBusy(true);
    try {
      let imageUrl = formGambarGame.trim();
      if (imageFile) {
        const ext = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
        }[imageFile.type];
        const path = `games/${crypto.randomUUID()}.${ext}`;
        const bucket = supabase.storage.from("product-images");
        const { error: uploadError } = await bucket.upload(path, imageFile, {
          contentType: imageFile.type,
          upsert: false,
        });
        if (uploadError)
          throw new Error(
            "Upload gambar gagal. Periksa koneksi dan izin Storage.",
          );
        imageUrl = bucket.getPublicUrl(path).data.publicUrl;
        setFormGambarGame(imageUrl);
        setImageFile(null);
      }
      const { error } = await supabase.rpc("admin_save_game", {
        p_id: modalProduk.mode === "edit" ? modalProduk.id : null,
        p_name: formNamaGame.trim(),
        p_publisher: formPublisherGame.trim(),
        p_image: imageUrl,
        p_needs_zone: formZone,
        p_numeric_id: formNumeric,
      });
      if (error)
        throw new Error("Produk gagal disimpan. Periksa data dan coba lagi.");
      setModalProduk(null);
      setImageFile(null);
      setCatalogStatus("loading");
      setCatalogAttempt((n) => n + 1);
      notify("Perubahan produk berhasil disimpan.");
    } catch (error) {
      notify(error.message || "Produk gagal disimpan.");
    } finally {
      productLock.current = false;
      setProductBusy(false);
    }
  };
  const hapusProduk = async (id) => {
    const game = games.find((g) => g.id === id);
    if (!isAdmin || !game || productLock.current) return;
    if (
      !(await ask(
        `${game.isActive ? "Nonaktifkan" : "Aktifkan"} ${game.nama}?`,
      ))
    )
      return;
    return mutateProduct("admin_set_game_status", {
      p_id: id,
      p_is_active: !game.isActive,
    });
  };
  const bukaKelolaNominal = (game) => {
    setFormLabelNominal("");
    setFormHargaNominal("");
    setEditingNominalId(null);
    setModalNominalGameId(game.id);
  };
  const mulaiEditNominal = (item) => {
    setEditingNominalId(item.id);
    setFormLabelNominal(item.label);
    setFormHargaNominal(String(item.harga));
  };
  const simpanNominal = (e) => {
    e.preventDefault();
    const price = Number(formHargaNominal);
    if (
      !modalNominalGameId ||
      !formLabelNominal.trim() ||
      !Number.isSafeInteger(price) ||
      price <= 0
    )
      return notify("Isi nama dan harga bulat positif.");
    return mutateProduct(
      "admin_save_nominal",
      {
        p_id: editingNominalId,
        p_game_id: modalNominalGameId,
        p_name: formLabelNominal.trim(),
        p_price: price,
      },
      () => {
        setEditingNominalId(null);
        setFormLabelNominal("");
        setFormHargaNominal("");
      },
    );
  };
  const hapusNominal = async (id) => {
    const item = (nominalByGame[modalNominalGameId] || []).find(
      (n) => n.id === id,
    );
    if (!isAdmin || !item || productLock.current) return;
    if (
      !(await ask(
        `${item.isActive ? "Nonaktifkan" : "Aktifkan"} ${item.label}?`,
      ))
    )
      return;
    return mutateProduct("admin_set_nominal_status", {
      p_id: id,
      p_is_active: !item.isActive,
    });
  };

  const approvePembayaran = async (id) => {
    if (pembayaranMasuk.find((p) => p.id === id)?.simulation) return;
    if (!isAdmin || !(await ask("Setujui konfirmasi transaksi uji ini?")))
      return;
    setPembayaranMasuk((prev) =>
      prev.map((p) =>
        p.id === id &&
        ["pending", "unpaid", "expired", "review"].includes(p.status)
          ? {
              ...p,
              status: "approved",
              reason: "",
              audit: [
                ...(p.audit || []),
                { text: "Pembayaran disetujui", at: Date.now() },
              ],
              topStatus: "processing",
              paidAt: Date.now(),
            }
          : p,
      ),
    );
  };
  const rejectPembayaran = async (id) => {
    if (pembayaranMasuk.find((p) => p.id === id)?.simulation) return;
    if (!isAdmin) return;
    const reason = await ask("Alasan penolakan (wajib):", true);
    if (!reason?.trim()) return;
    setPembayaranMasuk((prev) =>
      prev.map((p) =>
        p.id === id &&
        ["pending", "unpaid", "expired", "review"].includes(p.status)
          ? {
              ...p,
              status: "rejected",
              reason: reason.trim(),
              audit: [
                ...(p.audit || []),
                {
                  text: `Pembayaran ditolak: ${reason.trim()}`,
                  at: Date.now(),
                },
              ],
            }
          : p,
      ),
    );
  };
  const reviewPayment = async (id) => {
    if (pembayaranMasuk.find((p) => p.id === id)?.simulation) return;
    if (!isAdmin) return;
    const reason = await ask("Alasan pemeriksaan ulang pembayaran:", true);
    if (!reason?.trim()) return;
    setPembayaranMasuk((prev) =>
      prev.map((p) =>
        p.id === id && p.status === "rejected"
          ? {
              ...p,
              status: "review",
              reason: "",
              audit: [
                ...(p.audit || []),
                {
                  text: `Pemeriksaan pembayaran: ${reason.trim()} (alasan sebelumnya: ${p.reason || "—"})`,
                  at: Date.now(),
                },
              ],
            }
          : p,
      ),
    );
  };
  const changeTop = async (id, status) => {
    if (pembayaranMasuk.find((p) => p.id === id)?.simulation) return;
    if (!isAdmin) return;
    const reason =
      status === "review" ||
      pembayaranMasuk.find((p) => p.id === id)?.topStatus === "review"
        ? await ask(
            "Catatan pemeriksaan top up (jangan kirim ulang tanpa verifikasi):",
            true,
          )
        : "";
    if (
      reason === null ||
      ((status === "review" ||
        pembayaranMasuk.find((p) => p.id === id)?.topStatus === "review") &&
        !reason.trim())
    )
      return;
    setPembayaranMasuk((prev) =>
      prev.map((p) =>
        p.id === id &&
        p.status === "approved" &&
        ((p.topStatus === "processing" &&
          ["done", "failed"].includes(status)) ||
          (p.topStatus === "failed" && status === "processing") ||
          (p.topStatus === "done" && status === "review") ||
          (p.topStatus === "review" && ["done", "failed"].includes(status)))
          ? {
              ...p,
              topStatus: status,
              audit: [
                ...(p.audit || []),
                { text: `Top up: ${status} ${reason || ""}`, at: Date.now() },
              ],
            }
          : p,
      ),
    );
  };
  const goAdmin = (tab, code) => {
    setActiveAdminPage(tab);
    if (tab === "Komplain") {
      setSearchKomplain(code);
      setFilterCS("Semua");
    } else {
      setSearchPembayaran(code);
      setFilterPay("Semua");
    }
  };
  // Dipakai dari halaman Pembayaran (misal status ditolak), beda dari
  // bukaBantuanDariTransaksi karena di sini belum tentu ada di Riwayat Transaksi
  const bukaLaporMasalahDariPembayaran = () => {
    setKategoriKomplain("Masalah Pembayaran");
    setKodeTransaksiKomplain(kodeTransaksi);
    setEmailKomplain(owner(entriPembayaranIni));
    setPesanKomplain("");
    setActive("AjukanKomplain");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const bukaBantuanDariTransaksi = (trx) => {
    setKategoriKomplain(
      trx.status === "approved" ? "Top Up Belum Masuk" : "Masalah Pembayaran",
    );
    setKodeTransaksiKomplain(trx.kodeTransaksi);
    setEmailKomplain(loginEmail);
    setPesanKomplain("");
    setActive("AjukanKomplain");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const jumlahKomplainBelumSelesai = daftarKomplain.filter(
    (item) => item.status !== "Selesai",
  ).length;
  const jumlahPembayaranPending = pembayaranMasuk.filter((p) =>
    ["pending", "unpaid"].includes(p.status),
  ).length;

  // ===== SEARCH DI TIAP TAB ADMIN =====
  const [searchProduk, setSearchProduk] = useState("");
  const [searchPembayaran, setSearchPembayaran] = useState("");
  const [searchKomplain, setSearchKomplain] = useState("");

  const gamesTersaring = games.filter((g) =>
    g.nama.toLowerCase().includes(searchProduk.toLowerCase()),
  );
  const pembayaranTersaring = pembayaranMasuk.filter(
    (p) =>
      (filterPay === "Semua" ||
        (filterPay === "Menunggu pembayaran" &&
          ["pending", "unpaid"].includes(p.status)) ||
        (filterPay === "Kedaluwarsa" && p.status === "expired") ||
        (filterPay === "Pembayaran berhasil" && p.status === "approved") ||
        (filterPay === "Konfirmasi simulasi berhasil" &&
          p.status === "simulated_paid") ||
        (filterPay === "Ditolak" && p.status === "rejected") ||
        (filterPay === "Top up gagal" && p.topStatus === "failed") ||
        (filterPay === "Pemeriksaan ulang" &&
          (p.status === "review" || p.topStatus === "review")) ||
        (filterPay === "Proses top up" && p.topStatus === "processing") ||
        (filterPay === "Komplain" &&
          daftarKomplain.some(
            (c) => c.kodeTransaksi === p.trxId && c.status !== "Selesai",
          ))) &&
      `${p.game} ${p.nominal} ${p.pemesan} ${p.trxId}`
        .toLowerCase()
        .includes(searchPembayaran.toLowerCase()),
  );
  const komplainTersaring = daftarKomplain.filter(
    (c) =>
      (filterCS === "Semua" || c.status === filterCS) &&
      `${c.kodeKomplain} ${c.email} ${c.kategori} ${c.kodeTransaksi}`
        .toLowerCase()
        .includes(searchKomplain.toLowerCase()),
  );

  const myComplaints = daftarKomplain.filter(
    (c) => isLoggedIn && !isAdmin && c.customerId === accountId && c.fromServer,
  );
  const productPagination = usePagination(
    gamesTersaring,
    JSON.stringify([active, activeAdminPage, searchProduk]),
    10,
  );
  const paymentPagination = usePagination(
    pembayaranTersaring,
    JSON.stringify([active, activeAdminPage, searchPembayaran, filterPay]),
    10,
  );
  const complaintPagination = usePagination(
    komplainTersaring,
    JSON.stringify([active, activeAdminPage, searchKomplain, filterCS]),
    10,
  );
  const historyPagination = usePagination(
    transactions,
    JSON.stringify([active, accountPage, loginEmail]),
    5,
  );
  const myComplaintPagination = usePagination(
    myComplaints,
    JSON.stringify([active, accountPage, loginEmail]),
    5,
  );

  const dashboardOrders = pembayaranMasuk.filter(
    (p) => p.simulation && p.fromHistory,
  );
  const paidOrders = dashboardOrders.filter(
    (p) => p.status === "simulated_paid",
  );
  const expiredOrders = dashboardOrders.filter(
    (p) =>
      p.status === "expired" ||
      (p.status === "pending" && p.expiresAt <= (now || Date.now())),
  );
  const pendingOrders = dashboardOrders.filter(
    (p) => p.status === "pending" && p.expiresAt > (now || Date.now()),
  );
  const historyReady = historyStatus === "ready";
  const metric = (value) => (historyReady ? value : "—");
  const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
  const revenue = paidOrders.reduce((sum, p) => sum + Number(p.harga || 0), 0);
  const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const revenueDays = Array.from({ length: dashboardPeriod }, (_, i) => {
    const d = new Date(now || Date.now());
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - dashboardPeriod + 1 + i);
    return {
      key: dayKey(d),
      label: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      amount: 0,
    };
  });
  paidOrders.forEach((p) => {
    if (p.paidAt) {
      const day = revenueDays.find((d) => d.key === dayKey(new Date(p.paidAt)));
      if (day) day.amount += Number(p.harga || 0);
    }
  });
  const chartMax = Math.max(1, ...revenueDays.map((d) => d.amount));
  const bestGames = Object.entries(
    paidOrders.reduce((acc, p) => {
      const key = p.gameId ?? p.game;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, Object.create(null)),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => [
      games.find((g) => String(g.id) === id)?.nama ||
        paidOrders.find((p) => String(p.gameId ?? p.game) === id)?.game ||
        id,
      count,
    ]);
  const dashboardCards = [
    ["Penjualan simulasi", metric(rupiah(revenue)), "💰", "text-green-700"],
    [
      "Total transaksi",
      metric(dashboardOrders.length),
      "🧾",
      "text-orange-600",
    ],
    [
      "Pembayaran simulasi berhasil",
      metric(paidOrders.length),
      "✓",
      "text-green-700",
    ],
    [
      "Menunggu pembayaran",
      metric(pendingOrders.length),
      "◷",
      "text-orange-600",
    ],
    ["Kedaluwarsa", metric(expiredOrders.length), "◷", "text-red-700"],
    [
      "Komplain aktif",
      complaintStatus === "ready" ? jumlahKomplainBelumSelesai : "—",
      "💬",
      "text-red-700",
    ],
    ["Pelanggan terdaftar", customerCount ?? "—", "👤", "text-gray-900"],
    [
      "Game aktif",
      catalogStatus === "ready" ? games.filter((g) => g.isActive).length : "—",
      "🎮",
      "text-orange-600",
    ],
    [
      "Tingkat keberhasilan",
      metric(
        dashboardOrders.length
          ? ((paidOrders.length / dashboardOrders.length) * 100).toLocaleString(
              "id-ID",
              { maximumFractionDigits: 1 },
            ) + "%"
          : "—",
      ),
      "📊",
      "text-green-700",
    ],
  ];

  if (!authReady)
    return (
      <div className="min-h-screen grid place-items-center text-gray-700">
        Memeriksa sesi...
      </div>
    );
  return (
    <div className="beliyu-responsive min-h-screen flex flex-col w-full overflow-x-clip bg-gray-50 pb-24 md:pb-0 [overflow-wrap:anywhere]">
      <style jsx global>{`
        html {
          font-size: clamp(16px, calc(12px + 0.35vw), 28px);
        }
        .beliyu-responsive > section {
          min-width: 0;
        }
        .beliyu-responsive input,
        .beliyu-responsive select,
        .beliyu-responsive textarea {
          min-width: 0;
        }
        .beliyu-responsive table {
          width: 100%;
        }
        @media (min-width: 1024px) {
          .beliyu-responsive > section {
            margin-top: 2rem;
          }
          .beliyu-responsive > header > div {
            padding-inline: 2rem;
          }
        }
      `}</style>
      {(notice || dialog) && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={dialog ? "Konfirmasi" : "Pemberitahuan"}
            className="bg-white rounded-2xl shadow-xl p-5 w-full max-w-md text-black space-y-4 max-h-[85dvh] overflow-y-auto overscroll-contain"
          >
            <h2 className="font-bold text-lg">
              {dialog ? "Konfirmasi" : "Pemberitahuan Beliyu"}
            </h2>
            <p className="whitespace-pre-wrap break-words">
              {dialog ? dialog.message : notice}
            </p>
            {dialog?.prompt && (
              <textarea
                autoFocus
                className="w-full border rounded-lg p-3 text-black"
                value={dialogText}
                onChange={(e) => setDialogText(e.target.value)}
              />
            )}
            <div className="flex justify-end gap-2">
              {dialog && (
                <button
                  className="border rounded-lg px-4 py-2"
                  onClick={() => closeDialog(false)}
                >
                  Batal
                </button>
              )}
              <button
                autoFocus={!dialog?.prompt}
                className="bg-orange-500 text-white rounded-lg px-4 py-2"
                onClick={() => (dialog ? closeDialog(true) : setNotice(""))}
              >
                {dialog ? "Lanjutkan" : "OK"}
              </button>
            </div>
          </div>
        </div>
      )}
      {deleteOpen && isLoggedIn && !isAdmin && (
        <div className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4">
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            onSubmit={handleDeleteAccount}
            noValidate
            className="bg-white rounded-2xl shadow-xl p-5 w-full max-w-md text-black space-y-4 max-h-[85dvh] overflow-y-auto overscroll-contain"
          >
            <h2
              id="delete-account-title"
              className="font-bold text-lg text-red-600"
            >
              Hapus Akun
            </h2>
            <p className="text-sm text-gray-700">
              Akun akan dihapus permanen. Anda tidak dapat mengakses kembali
              riwayat akun ini. Catatan transaksi dapat tetap disimpan tanpa
              identitas akun.
            </p>
            <p className="text-sm break-all">Akun: {loginEmail}</p>
            <fieldset disabled={deletingAccount} className="space-y-2">
              <label className="block text-sm font-medium">
                Konfirmasi password
              </label>
              <PasswordField
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Masukkan password akun"
                label="Konfirmasi password hapus akun"
                autoComplete="current-password"
              />
            </fieldset>
            {deleteError && (
              <p role="alert" className="text-sm text-red-600">
                {deleteError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={closeDeleteAccount}
                className="border rounded-lg px-4 py-2 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={deletingAccount}
                className="bg-red-600 hover:bg-red-700 text-white rounded-lg px-4 py-2 disabled:opacity-50"
              >
                {deletingAccount ? "Memproses..." : "Hapus Akun"}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* ===== TOP NAVBAR ===== */}
      <header className="bg-white shadow-sm sticky top-0 z-50 w-full">
        <div className="w-full max-w-[1920px] 2xl:max-w-[92vw] mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2 lg:gap-4">
          <button
            type="button"
            aria-label={isAdmin ? "Dashboard admin" : "Kembali ke Beranda"}
            onClick={() =>
              isAdmin
                ? (setActiveAdminPage("Dashboard"), setActive("Admin"))
                : navigate("Beranda")
            }
            className="shrink-0"
          >
            <img
              onError={(e) => {
                e.currentTarget.onerror = null;
                if (!e.currentTarget.src.startsWith("data:"))
                  e.currentTarget.src =
                    "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Crect width=%27160%27 height=%27160%27 fill=%27%23fff1e6%27/%3E%3Ctext x=%2780%27 y=%2785%27 text-anchor=%27middle%27 fill=%27%23c2410c%27%3EBeliyu%3C/text%3E%3C/svg%3E";
              }}
              src="/images/logoapp.png"
              alt="Beliyu"
              className="h-8 sm:h-12 lg:h-16 max-w-[90px] sm:max-w-[130px] lg:max-w-[180px] object-contain w-auto shrink-0"
            />
          </button>

          {!isAdmin && (
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Cari game..."
              className="flex-1 min-w-0 max-w-2xl bg-gray-100 rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm  outline-none text-black placeholder:text-gray-500"
            />
          )}

          {isAdmin && <div className="flex-1" />}

          {!isAdmin && (
            <nav className="hidden md:flex items-center gap-3 lg:gap-6 shrink-0">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => navigate(item.label)}
                  className={`text-sm font-medium ${
                    active === item.label ||
                    (item.label === "Akun" &&
                      ["Login", "Daftar", "LupaPassword"].includes(active)) ||
                    (item.label === "Bantuan" &&
                      ["Lacak", "AjukanKomplain"].includes(active))
                      ? "text-orange-600"
                      : "text-gray-600"
                  } hover:text-orange-600`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          {isLoggedIn ? (
            <button
              onClick={() => setActive(isAdmin ? "Admin" : "Akun")}
              className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 rounded-full pl-1 pr-3 py-1 shrink-0"
            >
              <span className="w-7 h-7 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                {userName.charAt(0).toUpperCase()}
              </span>
              <span className="hidden lg:inline max-w-[120px] truncate text-sm font-medium text-gray-700">
                {userName}
              </span>
            </button>
          ) : (
            <button
              onClick={() => setActive("Akun")}
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-medium px-3 sm:px-4 py-2 rounded-full shrink-0"
            >
              Login
            </button>
          )}
        </div>
      </header>

      {["Beranda", "Game", "Favorit", "Detail", "Admin"].includes(active) &&
        catalogStatus !== "ready" && (
          <section
            className="w-full max-w-[1920px] mx-auto px-4 lg:px-8 mt-4 text-center text-sm text-gray-700"
            role="status"
          >
            {catalogStatus === "loading" ? (
              "Memuat katalog..."
            ) : (
              <>
                <p>Katalog gagal dimuat.</p>
                <button
                  className="mt-2 text-orange-600 font-semibold"
                  onClick={() => setCatalogAttempt((n) => n + 1)}
                >
                  Coba lagi
                </button>
              </>
            )}
          </section>
        )}
      {/* ===== HALAMAN BERANDA ===== */}
      {active === "Beranda" && (
        <>
          <section className="w-full max-w-[1920px] 2xl:max-w-[92vw] mx-auto px-4 lg:px-8 2xl:px-12 mt-4">
            <div className="bg-gradient-to-r from-orange-500 to-blue-900 rounded-2xl p-6 md:p-10 xl:p-16 text-white">
              <span className="bg-orange-400/80 text-xs font-semibold px-3 py-1 rounded-full">
                Top Up Game
              </span>
              <h2 className="text-2xl md:text-4xl xl:text-5xl font-extrabold mt-3">
                Lebih Cepat, Lebih{" "}
                <span className="text-orange-300">Murah!</span>
              </h2>
              <p className="text-sm md:text-base mt-2 text-gray-100">
                Top up game favoritmu hanya di Beliyu!
              </p>
              <button
                onClick={() => navigate("Game")}
                className="mt-4 bg-orange-500 hover:bg-orange-600 px-5 py-2 rounded-full font-medium text-sm"
              >
                Top Up Sekarang →
              </button>
            </div>
          </section>

          <section className="w-full max-w-[1920px] 2xl:max-w-[92vw] mx-auto px-4 lg:px-8 2xl:px-12 mt-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">🔥 Game Populer</h3>
              <button
                onClick={() => navigate("Game")}
                className="text-orange-600 text-sm font-medium"
              >
                Lihat Semua →
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-3 lg:gap-5 pb-2">
              {games.map((game) => (
                <button
                  key={game.id}
                  disabled={!nominalByGame[game.id]?.length}
                  onClick={() => bukaDetailGame(game)}
                  className="flex flex-col items-center min-w-0 w-full disabled:opacity-50"
                >
                  <img
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      if (!e.currentTarget.src.startsWith("data:"))
                        e.currentTarget.src =
                          "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Crect width=%27160%27 height=%27160%27 fill=%27%23fff1e6%27/%3E%3Ctext x=%2780%27 y=%2785%27 text-anchor=%27middle%27 fill=%27%23c2410c%27%3EBeliyu%3C/text%3E%3C/svg%3E";
                    }}
                    src={game.gambar}
                    alt={game.nama}
                    className="w-full aspect-square rounded-2xl object-cover shadow"
                  />
                  <span className="text-xs text-center mt-2 text-gray-700">
                    {game.nama}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="w-full max-w-[1920px] 2xl:max-w-[92vw] mx-auto px-4 lg:px-8 2xl:px-12 mt-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">👑 Top Up Favorit</h3>
              <button
                onClick={() => setActive("Favorit")}
                className="text-orange-600 text-sm font-medium"
              >
                Lihat Semua →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {favorit.slice(0, 3).map((item) => {
                const game = item.game;
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl shadow p-4 relative"
                  >
                    <div className="font-semibold text-gray-800">
                      {item.nama}
                    </div>
                    <div className="text-sm text-gray-500 mb-2">
                      {item.desc}
                    </div>
                    <div className="text-orange-600 font-bold mb-3">
                      {item.harga}
                    </div>
                    <button
                      onClick={() => game && bukaDetailGame(game, item.nominal)}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm font-medium"
                    >
                      Beli Sekarang →
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* ===== HALAMAN SEMUA GAME ===== */}
      {active === "Game" && (
        <section className="w-full max-w-[1920px] 2xl:max-w-[92vw] mx-auto px-4 lg:px-8 2xl:px-12 mt-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            {searchQuery ? `Hasil pencarian "${searchQuery}"` : "Semua Game"}
          </h2>
          {filteredGames.length === 0 ? (
            <p className="text-sm text-gray-600 text-center py-10">
              {catalogStatus !== "ready"
                ? ""
                : searchQuery
                  ? `Game "${searchQuery}" tidak ditemukan.`
                  : "Belum ada game tersedia."}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7 gap-4">
              {filteredGames.map((game) => (
                <div
                  key={game.id}
                  className="bg-white rounded-xl shadow overflow-hidden flex flex-col"
                >
                  <img
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      if (!e.currentTarget.src.startsWith("data:"))
                        e.currentTarget.src =
                          "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Crect width=%27160%27 height=%27160%27 fill=%27%23fff1e6%27/%3E%3Ctext x=%2780%27 y=%2785%27 text-anchor=%27middle%27 fill=%27%23c2410c%27%3EBeliyu%3C/text%3E%3C/svg%3E";
                    }}
                    src={game.gambar}
                    alt={game.nama}
                    className="w-full aspect-square object-cover"
                  />
                  <div className="p-3 flex flex-col flex-1">
                    <span className="text-orange-500 text-xs">
                      {game.publisher}
                    </span>
                    <span className="text-gray-800 text-sm font-semibold mb-3 line-clamp-2">
                      {game.nama}
                    </span>
                    <button
                      disabled={!nominalByGame[game.id]?.length}
                      onClick={() => bukaDetailGame(game)}
                      className="mt-auto border border-orange-500 text-orange-500 text-xs font-medium py-1.5 rounded-full hover:bg-orange-500 hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      TOP UP
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ===== HALAMAN SEMUA TOP UP FAVORIT ===== */}
      {active === "Favorit" && (
        <section className="w-full max-w-[1920px] 2xl:max-w-[92vw] mx-auto px-4 lg:px-8 2xl:px-12 mt-6">
          <button
            onClick={() => setActive("Beranda")}
            className="text-orange-600 mb-4 flex items-center gap-1 font-medium"
          >
            ← Kembali
          </button>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Semua Top Up Favorit
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {favorit.map((item) => {
              const game = item.game;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow p-4 relative"
                >
                  <div className="font-semibold text-gray-800">{item.nama}</div>
                  <div className="text-sm text-gray-500 mb-2">{item.desc}</div>
                  <div className="text-orange-600 font-bold mb-3">
                    {item.harga}
                  </div>
                  <button
                    onClick={() => game && bukaDetailGame(game, item.nominal)}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm font-medium"
                  >
                    Beli Sekarang →
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ===== HALAMAN DETAIL TOP UP ===== */}
      {active === "Detail" && selectedGame && (
        <section className="w-full max-w-[1920px] 2xl:max-w-[92vw] mx-auto px-4 lg:px-8 2xl:px-12 mt-6">
          <OrderSteps step={1} />
          <button
            onClick={() => navigate("Game")}
            className="text-orange-600 mb-4 flex items-center gap-1 font-medium"
          >
            ← Kembali
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-xl shadow p-4 flex gap-4 items-center">
                <img
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    if (!e.currentTarget.src.startsWith("data:"))
                      e.currentTarget.src =
                        "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Crect width=%27160%27 height=%27160%27 fill=%27%23fff1e6%27/%3E%3Ctext x=%2780%27 y=%2785%27 text-anchor=%27middle%27 fill=%27%23c2410c%27%3EBeliyu%3C/text%3E%3C/svg%3E";
                  }}
                  src={selectedGame.gambar}
                  alt={selectedGame.nama}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div>
                  <span className="text-orange-500 text-xs">
                    {selectedGame.publisher}
                  </span>
                  <h2 className="font-semibold text-gray-800">
                    {selectedGame.nama}
                  </h2>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-4">
                <h3 className="font-semibold text-gray-800 mb-3">
                  1. Masukkan ID Pengguna
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder={
                      numericId(selectedGame)
                        ? "ID Pengguna (angka)"
                        : "ID / Username"
                    }
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm  placeholder-gray-400 outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                  />
                  {needsZone(selectedGame) && (
                    <input
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      placeholder="ID Zona"
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm  placeholder-gray-400 outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                    />
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-4">
                <h3 className="font-semibold text-gray-800 mb-3">
                  2. Pilih Jumlah
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(nominalByGame[selectedGame.id] || []).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setSelectedNominal(item)}
                      className={`border rounded-lg p-3 text-left ${
                        selectedNominal?.id === item.id
                          ? "border-orange-500 bg-orange-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="text-sm font-medium text-gray-800">
                        {item.label}
                      </div>
                      <div className="text-orange-600 text-sm font-semibold">
                        Rp {item.harga.toLocaleString("id-ID")}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {!isLoggedIn && (
                <div className="bg-white rounded-xl shadow p-4">
                  <h3 className="font-semibold text-gray-800 mb-1">
                    3. Email Pesanan
                  </h3>
                  <p className="text-xs text-gray-500 mb-3">
                    Email digunakan untuk identifikasi transaksi, bukan
                    pengiriman bukti.
                  </p>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm  placeholder-gray-400 outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                  />
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow p-4 h-fit">
              <h3 className="font-semibold text-gray-800 mb-3">Checkout</h3>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Item</span>
                <span className="text-gray-800">
                  {selectedNominal?.label || "-"}
                </span>
              </div>
              <div className="flex justify-between text-sm mb-4 pb-4 border-b">
                <span className="text-gray-500">Total</span>
                <span className="text-orange-600 font-bold">
                  Rp {(selectedNominal?.harga || 0).toLocaleString("id-ID")}
                </span>
              </div>

              {!isLoggedIn && (
                <p className="text-xs text-amber-600 bg-amber-50 rounded-lg p-2 mb-3">
                  Riwayat sesi akan hilang saat halaman dimuat ulang.
                </p>
              )}

              {!bisaLanjutBayar && (
                <p className="text-xs text-gray-600 mb-2">
                  {!selectedNominal
                    ? "Pilih paket nominal."
                    : !/^[a-zA-Z0-9_ .#@-]{2,80}$/.test(userId.trim()) ||
                        (numericId(selectedGame) &&
                          !/^\d+$/.test(userId.trim()))
                      ? "Masukkan ID pengguna yang valid."
                      : needsZone(selectedGame) && !/^\d+$/.test(zoneId.trim())
                        ? "ID zona wajib berupa angka."
                        : "Periksa email dan paket nominal."}
                </p>
              )}
              <button
                onClick={bukaPembayaran}
                disabled={!bisaLanjutBayar || creatingPayment || !authReady}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white py-2.5 rounded-lg font-medium text-sm"
              >
                {creatingPayment ? "Membuat QR..." : "Beli Sekarang"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ===== HALAMAN PEMBAYARAN SIMULASI ===== */}
      {active === "Pembayaran" && entriPembayaranIni && !isAdmin && (
        <section className="w-full max-w-lg lg:max-w-2xl mx-auto px-4 lg:px-8 2xl:px-12 mt-6">
          <OrderSteps
            step={
              entriPembayaranIni.status === "simulated_paid" ||
              (entriPembayaranIni.status === "approved" &&
                entriPembayaranIni.topStatus === "done")
                ? 3
                : 2
            }
          />
          <button
            onClick={() => setActive(paymentBack)}
            className="text-orange-600 mb-4 flex items-center gap-1 font-medium"
          >
            ← Kembali
          </button>

          <div className="bg-white rounded-xl shadow p-6 text-center">
            <h2 className="font-semibold text-gray-800 mb-1">
              {["pending", "unpaid"].includes(entriPembayaranIni.status)
                ? "Pindai QR Code"
                : payLabel(entriPembayaranIni)}
            </h2>
            {entriPembayaranIni.simulation && (
              <p className="text-xs text-gray-600 mb-2">
                Konfirmasi uji — tanpa pembayaran nyata
              </p>
            )}
            <p className="text-sm text-gray-500 mb-1">
              {entriPembayaranIni.game} — {entriPembayaranIni.nominal}
            </p>
            <p className="text-xs text-gray-600 mb-4">
              No. Transaksi: {kodeTransaksi}{" "}
              <button
                type="button"
                className="ml-2 text-orange-700 underline"
                onClick={() => copyCode(kodeTransaksi)}
              >
                Salin
              </button>
            </p>

            {["pending", "unpaid"].includes(entriPembayaranIni.status) && (
              <>
                <div className="mx-auto w-full max-w-56 aspect-square bg-white border-2 border-gray-800 rounded-lg p-3 flex items-center justify-center">
                  {entriPembayaranIni.qrCode ? (
                    <img
                      src={entriPembayaranIni.qrCode}
                      alt="QR konfirmasi Beliyu"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <p className="text-sm text-gray-600">QR belum tersedia.</p>
                  )}
                </div>
              </>
            )}

            <div className="mt-5 pt-4 border-t text-left">
              <div className="flex justify-between gap-3 text-sm mb-1">
                <span className="text-gray-600">User ID</span>
                <span className="text-gray-800 text-right break-all">
                  {entriPembayaranIni.userId}
                </span>
              </div>
              {entriPembayaranIni.zoneId && (
                <div className="flex justify-between gap-3 text-sm mb-1">
                  <span className="text-gray-600">Zone ID</span>
                  <span className="text-gray-800 break-all">
                    {entriPembayaranIni.zoneId}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Metode</span>
                <span className="text-gray-800">QR Code</span>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-500">Total Bayar</span>
                <span className="text-orange-600 font-bold">
                  Rp {entriPembayaranIni.harga.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 shrink-0">Email pesanan</span>
                <span className="text-gray-800 min-w-0 break-all text-right ml-3">
                  {owner(entriPembayaranIni)}
                </span>
              </div>
            </div>

            {["pending", "unpaid"].includes(entriPembayaranIni.status) && (
              <div className="mt-5 bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-amber-700 font-semibold">
                  ⏳ Menunggu pembayaran
                </p>
                {entriPembayaranIni.expiresAt && (
                  <p className="text-2xl font-bold text-amber-700 mt-2">
                    {remaining(entriPembayaranIni)}
                  </p>
                )}
                <p className="text-xs text-gray-600 mt-2">
                  Pindai QR dengan kamera HP, lalu buka tautannya. Status
                  diperbarui secara otomatis.
                </p>
              </div>
            )}
            {entriPembayaranIni.status === "expired" && (
              <div className="mt-5 bg-gray-100 rounded-lg p-4">
                <b className="text-gray-800">Pembayaran kedaluwarsa</b>
                <p className="text-sm text-gray-600 mt-2">
                  Jika sudah membayar, hubungi CS untuk pemeriksaan ulang.
                  Jangan bayar ulang sebelum diperiksa.
                </p>
                <button
                  onClick={bukaLaporMasalahDariPembayaran}
                  className="mt-3 text-orange-600 underline"
                >
                  Laporkan masalah
                </button>
              </div>
            )}
            <button
              onClick={() => openTracked(entriPembayaranIni)}
              className="mt-4 text-orange-600 underline text-sm"
            >
              Lacak transaksi
            </button>

            {/* ===== ADMIN SUDAH APPROVE ===== */}
            {["approved", "simulated_paid"].includes(
              entriPembayaranIni?.status,
            ) && (
              <div className="mt-5 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="text-3xl mb-1">✅</div>
                <p className="text-green-700 font-semibold">
                  {entriPembayaranIni.simulation
                    ? "Konfirmasi Berhasil"
                    : "Pembayaran Sukses"}
                </p>
                <div className="mt-3 bg-white border border-green-200 rounded-lg p-3">
                  <p className="text-xs text-gray-500">ID Transaksi</p>
                  <p className="text-sm font-bold text-gray-800 mt-1">
                    {kodeTransaksi}
                  </p>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {topLabel(entriPembayaranIni)} — email pesanan:{" "}
                  {owner(entriPembayaranIni)}
                </p>
                <button
                  onClick={() => setActive("Beranda")}
                  className="mt-4 w-full bg-gray-800 hover:bg-gray-900 text-white py-2 rounded-lg text-sm font-medium"
                >
                  Kembali ke Beranda
                </button>
              </div>
            )}

            {/* ===== ADMIN REJECT ===== */}
            {entriPembayaranIni?.status === "rejected" && (
              <div className="mt-5 bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="text-3xl mb-1">❌</div>
                <p className="text-red-600 font-semibold">Pembayaran Ditolak</p>
                <p className="text-xs text-gray-500 mt-1">
                  {entriPembayaranIni.reason}. Hubungi CS jika perlu pemeriksaan
                  ulang.
                </p>
                <button
                  onClick={() => bukaLaporMasalahDariPembayaran()}
                  className="mt-4 w-full bg-gray-800 hover:bg-gray-900 text-white py-2 rounded-lg text-sm font-medium"
                >
                  Laporkan Masalah
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {active === "Lacak" && !isAdmin && (
        <section className="w-full max-w-2xl lg:max-w-4xl mx-auto p-4 space-y-4 text-gray-800">
          <button
            type="button"
            onClick={() => {
              if (trackingBack === "Akun") setAccountPage("history");
              setActive(trackingBack);
            }}
            className="text-orange-600 text-sm font-medium"
          >
            ← Kembali
          </button>
          <h2 className="text-xl font-bold">
            {trackMode === "transaction" ? "Lacak Transaksi" : "Lacak Komplain"}
          </h2>
          <form
            onSubmit={trackOrder}
            className="bg-white rounded-xl p-4 space-y-3 shadow"
          >
            <input
              required
              value={trackCode}
              onChange={(e) => {
                setTrackCode(e.target.value);
                setTrackedId(null);
                setTrackedTicketId(null);
              }}
              placeholder={
                trackMode === "transaction"
                  ? "Kode transaksi BLY-SIM-..."
                  : "Nomor tiket BLY-CS-..."
              }
              className="w-full border rounded-lg p-3 text-black placeholder:text-gray-500"
            />
            <input
              required
              type="email"
              disabled={isLoggedIn}
              value={isLoggedIn ? loginEmail : trackEmail}
              onChange={(e) => {
                setTrackEmail(e.target.value);
                setTrackedId(null);
                setTrackedTicketId(null);
              }}
              placeholder={
                trackMode === "transaction" ? "Email pesanan" : "Email komplain"
              }
              className="w-full border rounded-lg p-3 text-black placeholder:text-gray-500"
            />
            <button
              disabled={trackingBusy || complaintBusy}
              className="w-full bg-orange-500 text-white rounded-lg p-3 disabled:opacity-50"
            >
              {trackingBusy || complaintBusy ? "Memeriksa..." : "Cek status"}
            </button>
          </form>
          {trackMode === "complaint" && trackedTicket && (
            <div className="bg-white rounded-xl p-4 space-y-3 shadow break-words">
              <b>
                {trackedTicket.kodeKomplain}{" "}
                <ComplaintBadge label={trackedTicket.status} />
              </b>
              <p>{trackedTicket.pesan}</p>
              {(trackedTicket.replies || []).map((r, i) => (
                <p key={i} className="bg-gray-100 p-2 rounded">
                  {r.role}: {r.text}
                </p>
              ))}
              <button
                className="text-orange-600 underline"
                disabled={complaintBusy || trackedTicket.status === "Selesai"}
                onClick={async () => {
                  if (isLoggedIn) {
                    if (trackedTicket.status === "Selesai" || complaintBusy)
                      return;
                    const text = await ask("Balasan pelanggan", true);
                    if (text?.trim())
                      await replyCustomer(trackedTicket.id, text);
                    return;
                  }
                  const message = await ask("Balasan pelanggan", true);
                  if (message?.trim()) await replyGuest(trackedTicket, message);
                }}
              >
                {trackedTicket.status === "Selesai" ? "Tiket ditutup" : "Balas"}
              </button>
            </div>
          )}
          {trackMode === "transaction" && tracked && (
            <div className="bg-white rounded-xl p-4 space-y-3 shadow">
              <b>
                {tracked.game} — {tracked.nominal}
              </b>
              <p className="break-all">
                {tracked.trxId}{" "}
                <button
                  type="button"
                  className="text-orange-700 underline"
                  onClick={() => copyCode(tracked.trxId)}
                >
                  Salin
                </button>
              </p>
              <p>Rp {tracked.harga.toLocaleString("id-ID")}</p>
              <p>
                <Status label={payLabel(tracked)} />
              </p>
              <p>
                <Status label={topLabel(tracked)} />
              </p>
              {tracked.reason && (
                <p className="text-red-600">{tracked.reason}</p>
              )}
              {["pending", "unpaid"].includes(tracked.status) && (
                <p className="text-amber-700">
                  Menunggu konfirmasi QR simulasi.{" "}
                  {tracked.expiresAt && `Sisa waktu: ${remaining(tracked)}`}
                </p>
              )}
              {["pending", "unpaid"].includes(tracked.status) &&
                tracked.expiresAt > now &&
                resumableTracking && (
                  <button
                    className="w-full bg-orange-500 text-white rounded-lg p-3 font-semibold"
                    onClick={() => {
                      if (tracked.expiresAt <= Date.now())
                        return notify("Pembayaran kedaluwarsa.");
                      setKodeTransaksi(tracked.trxId);
                      setPaymentBack("Lacak");
                      setActive("Pembayaran");
                    }}
                  >
                    Lanjutkan Pembayaran
                  </button>
                )}
              {tracked.status === "pending" && !resumableTracking && (
                <p className="text-gray-600">
                  QR hanya tersedia di sesi pemesanan awal. Buka kembali sesi
                  tersebut untuk melanjutkan pembayaran.
                </p>
              )}
              {tracked.status === "expired" && (
                <p className="text-gray-600">
                  Jika sudah membayar, laporkan masalah untuk pemeriksaan ulang.
                </p>
              )}
              <button
                className="block text-orange-600 underline"
                onClick={() => {
                  setKategoriKomplain(
                    tracked.status === "approved"
                      ? "Top Up Belum Masuk"
                      : "Masalah Pembayaran",
                  );
                  setKodeTransaksiKomplain(tracked.trxId);
                  setEmailKomplain(owner(tracked));
                  setPesanKomplain("");
                  setActive("AjukanKomplain");
                }}
              >
                Laporkan masalah
              </button>
              {daftarKomplain
                .filter(
                  (c) =>
                    c.kodeTransaksi === tracked.trxId &&
                    c.email.trim().toLowerCase() === owner(tracked),
                )
                .map((c) => (
                  <div key={c.id} className="border rounded-lg p-3 space-y-2">
                    <b>
                      {c.kodeKomplain} <ComplaintBadge label={c.status} />
                    </b>
                    <p>{c.pesan}</p>
                    {(c.replies || []).map((r, i) => (
                      <p key={i} className="bg-gray-100 p-2 rounded text-black">
                        {r.role}: {r.text}
                      </p>
                    ))}
                    <button
                      className="text-orange-600"
                      disabled={complaintBusy || c.status === "Selesai"}
                      onClick={async () => {
                        if (isLoggedIn) {
                          if (c.status === "Selesai" || complaintBusy) return;
                          const text = await ask("Balasan pelanggan", true);
                          if (text?.trim()) await replyCustomer(c.id, text);
                          return;
                        }
                        const text = await ask("Balasan pelanggan", true);
                        if (text?.trim()) await replyGuest(c, text);
                      }}
                    >
                      {c.status === "Selesai" ? "Tiket ditutup" : "Balas"}
                    </button>
                  </div>
                ))}
            </div>
          )}
        </section>
      )}
      {/* ===== HALAMAN LOGIN ===== */}
      {(active === "Akun" || active === "Login") &&
        authReady &&
        !isLoggedIn && (
          <section className="w-full max-w-md lg:max-w-lg 2xl:max-w-xl mx-auto px-4 lg:px-8 2xl:px-12 mt-10">
            <div className="bg-white rounded-xl shadow p-6">
              <div className="text-center mb-6">
                <img
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    if (!e.currentTarget.src.startsWith("data:"))
                      e.currentTarget.src =
                        "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Crect width=%27160%27 height=%27160%27 fill=%27%23fff1e6%27/%3E%3Ctext x=%2780%27 y=%2785%27 text-anchor=%27middle%27 fill=%27%23c2410c%27%3EBeliyu%3C/text%3E%3C/svg%3E";
                  }}
                  src="/images/logoapp.png"
                  alt="Beliyu"
                  className="h-14 w-auto mx-auto mb-2"
                />
                <h2 className="font-semibold text-gray-800">
                  Masuk ke Akun Kamu
                </h2>
              </div>

              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm  placeholder-gray-400 outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm text-gray-600">Password</label>
                    <button
                      type="button"
                      onClick={bukaLupaPassword}
                      className="text-xs text-orange-600 font-medium"
                    >
                      Lupa password?
                    </button>
                  </div>
                  <PasswordField
                    label="Password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan password"
                    autoComplete="current-password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-lg font-medium text-sm mt-2 disabled:opacity-50"
                >
                  {busy ? "Memproses..." : "Login"}
                </button>
              </form>

              <p className="text-center text-sm text-gray-500 mt-4">
                Belum punya akun?{" "}
                <button
                  onClick={() => setActive("Daftar")}
                  className="text-orange-600 font-medium"
                >
                  Daftar di sini
                </button>
              </p>

              <p className="text-center text-xs text-gray-600 mt-3">
                Login menggunakan akun Beliyu yang terdaftar.
              </p>
            </div>
          </section>
        )}

      {/* ===== HALAMAN LUPA PASSWORD ===== */}
      {active === "LupaPassword" && (
        <section className="w-full max-w-md lg:max-w-lg 2xl:max-w-xl mx-auto px-4 lg:px-8 2xl:px-12 mt-10">
          <div className="bg-white rounded-xl shadow p-6">
            <button
              onClick={() => setActive("Akun")}
              className="text-orange-600 mb-4 flex items-center gap-1 font-medium text-sm"
            >
              ← Kembali ke Login
            </button>

            <div className="text-center mb-6">
              <img
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  if (!e.currentTarget.src.startsWith("data:"))
                    e.currentTarget.src =
                      "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Crect width=%27160%27 height=%27160%27 fill=%27%23fff1e6%27/%3E%3Ctext x=%2780%27 y=%2785%27 text-anchor=%27middle%27 fill=%27%23c2410c%27%3EBeliyu%3C/text%3E%3C/svg%3E";
                }}
                src="/images/logoapp.png"
                alt="Beliyu"
                className="h-14 w-auto mx-auto mb-2"
              />
              <h2 className="font-semibold text-gray-800">Lupa Password</h2>
              <p className="text-xs text-gray-500 mt-1">
                Masukkan email akun untuk meminta tautan reset.
              </p>
            </div>

            {!forgotSent ? (
              <form onSubmit={handleForgotPassword} className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm  placeholder-gray-400 outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-lg font-medium text-sm mt-2"
                >
                  Kirim tautan reset
                </button>
              </form>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <div className="text-2xl mb-1">📧</div>
                <p className="text-green-700 font-semibold text-sm">
                  Permintaan reset diterima
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Jika akun tersedia, periksa kotak masuk dan folder spam.
                </p>
                <p className="text-xs text-gray-600 mt-2">
                  Gunakan tautan terbaru untuk mengganti password.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {active === "ResetPassword" && recovering && (
        <section className="w-full max-w-md lg:max-w-lg 2xl:max-w-xl mx-auto px-4 lg:px-8 2xl:px-12 mt-10">
          <form
            onSubmit={finishReset}
            className="bg-white rounded-xl shadow p-6 space-y-4"
          >
            <h2 className="font-semibold text-gray-800">Password baru</h2>
            <PasswordField
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              placeholder="Password baru"
              label="Password baru"
              autoComplete="new-password"
            />
            <PasswordField
              value={resetConfirm}
              onChange={(e) => setResetConfirm(e.target.value)}
              placeholder="Konfirmasi password"
              label="Konfirmasi password"
              autoComplete="new-password"
            />
            <button
              disabled={busy}
              className="w-full bg-orange-500 text-white rounded-lg py-3"
            >
              Simpan password
            </button>
          </form>
        </section>
      )}
      {/* ===== HALAMAN DAFTAR (REGISTER) ===== */}
      {active === "Daftar" && (
        <section className="w-full max-w-md lg:max-w-lg 2xl:max-w-xl mx-auto px-4 lg:px-8 2xl:px-12 mt-10">
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-center mb-6">
              <img
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  if (!e.currentTarget.src.startsWith("data:"))
                    e.currentTarget.src =
                      "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Crect width=%27160%27 height=%27160%27 fill=%27%23fff1e6%27/%3E%3Ctext x=%2780%27 y=%2785%27 text-anchor=%27middle%27 fill=%27%23c2410c%27%3EBeliyu%3C/text%3E%3C/svg%3E";
                }}
                src="/images/logoapp.png"
                alt="Beliyu"
                className="h-14 w-auto mx-auto mb-2"
              />
              <h2 className="font-semibold text-gray-800">Buat Akun Baru</h2>
            </div>

            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Nama</label>
                <input
                  type="text"
                  required
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  placeholder="Nama kamu"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm  placeholder-gray-400 outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm  placeholder-gray-400 outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Password
                </label>
                <PasswordField
                  label="Password"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Konfirmasi Password
                </label>
                <PasswordField
                  label="Konfirmasi password"
                  value={registerConfirmPassword}
                  onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang password"
                  autoComplete="new-password"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-lg font-medium text-sm mt-2 disabled:opacity-50"
              >
                {busy ? "Memproses..." : "Daftar"}
              </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-4">
              Sudah punya akun?{" "}
              <button
                onClick={() => setActive("Akun")}
                className="text-orange-600 font-medium"
              >
                Login di sini
              </button>
            </p>
          </div>
        </section>
      )}

      {/* ===== HALAMAN AKUN (CUSTOMER) ===== */}
      {active === "Akun" && isLoggedIn && !isAdmin && (
        <section className="w-full max-w-3xl lg:max-w-5xl mx-auto px-4 lg:px-8 2xl:px-12 mt-10">
          <>
            <div className="bg-white rounded-xl shadow p-6 text-center mb-5">
              <div className="w-16 h-16 bg-orange-500 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-3">
                {userName.charAt(0).toUpperCase()}
              </div>
              <h2 className="font-semibold text-gray-800">{userName}</h2>
              <p className="text-sm text-gray-500 mb-5">{loginEmail}</p>

              <p className="text-xs text-orange-600 font-medium">
                Member Beliyu
              </p>
            </div>
            {accountPage === "menu" ? (
              <>
                <div className="bg-white rounded-xl shadow p-3 mb-5 space-y-2">
                  {[
                    [
                      "profile",
                      "👤",
                      "Informasi Pribadi",
                      "Lihat dan edit profil",
                    ],
                    [
                      "history",
                      "🧾",
                      "Riwayat Transaksi",
                      "Lihat seluruh pesanan",
                    ],
                    [
                      "complaints",
                      "💬",
                      "Komplain Saya",
                      "Kelola keluhan dan tanggapan",
                    ],
                    [
                      "password",
                      "🔒",
                      "Ubah Password",
                      "Pengaturan keamanan akun",
                    ],
                  ].map(([key, icon, title, desc]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setAccountPage(key)}
                      className="w-full flex items-center gap-3 text-left p-3 rounded-lg border border-gray-100 hover:bg-orange-50 text-black"
                    >
                      <span className="bg-orange-50 rounded-lg p-3 text-xl">
                        {icon}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold">{title}</span>
                        <span className="block text-sm text-gray-600">
                          {desc}
                        </span>
                      </span>
                      <span className="text-orange-600">›</span>
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full bg-white border border-red-400 text-red-600 hover:bg-red-50 py-3 rounded-lg font-medium"
                >
                  Keluar dari Akun
                </button>
                <button
                  type="button"
                  disabled={busy || deletingAccount}
                  onClick={() => {
                    setDeletePassword("");
                    setDeleteError("");
                    setDeleteOpen(true);
                  }}
                  className="w-full mt-3 bg-white border border-red-500 text-red-600 hover:bg-red-50 py-3 rounded-lg font-medium disabled:opacity-50"
                >
                  Hapus Akun
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAccountPage("menu")}
                className="mb-4 text-orange-600 font-medium"
              >
                ← Kembali ke Akun
              </button>
            )}
            {accountPage === "profile" && (
              <div className="bg-white rounded-xl shadow p-5 mb-5 text-black space-y-4">
                <h3 className="font-semibold">Informasi pribadi</h3>
                <form onSubmit={saveProfile} className="space-y-2">
                  <label className="block text-sm">Nama lengkap</label>
                  <input
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full border rounded-lg p-3 text-black"
                  />
                  <label className="block text-sm">Email akun</label>
                  <input
                    readOnly
                    value={loginEmail}
                    className="w-full border rounded-lg p-3 bg-gray-50 text-black"
                  />
                  <button className="bg-orange-500 text-white rounded-lg px-4 py-2">
                    Simpan profil
                  </button>
                </form>
              </div>
            )}
            {accountPage === "password" && (
              <div className="bg-white rounded-xl shadow p-5 mb-5 text-black">
                <h3 className="font-semibold">Ubah Password</h3>
                <form onSubmit={changePassword} className="space-y-2 mt-3">
                  {[
                    ["Password lama", oldPassword, setOldPassword],
                    [
                      "Password baru (minimal 8 karakter)",
                      newPassword,
                      setNewPassword,
                    ],
                    [
                      "Konfirmasi password baru",
                      confirmNewPassword,
                      setConfirmNewPassword,
                    ],
                  ].map(([label, value, setter]) => (
                    <label key={label} className="block text-sm">
                      {label}
                      <PasswordField
                        label={label}
                        value={value}
                        onChange={(e) => setter(e.target.value)}
                        autoComplete={
                          label === "Password lama"
                            ? "current-password"
                            : "new-password"
                        }
                      />
                    </label>
                  ))}
                  <button
                    disabled={busy}
                    className="bg-orange-500 text-white rounded-lg px-4 py-2 disabled:opacity-50"
                  >
                    {busy ? "Memproses..." : "Ubah password"}
                  </button>
                </form>
              </div>
            )}
            {accountPage === "complaints" && (
              <div className="bg-white rounded-xl shadow p-5 mb-5 text-black space-y-3">
                <h3 className="font-semibold">Komplain saya</h3>
                {complaintStatus === "loading" && (
                  <p className="text-sm">Memuat komplain...</p>
                )}
                {complaintStatus === "error" && (
                  <p className="text-sm">
                    Riwayat gagal dimuat.{" "}
                    <button
                      onClick={() => setComplaintRefresh((n) => n + 1)}
                      className="text-orange-600 underline"
                    >
                      Coba lagi
                    </button>
                  </p>
                )}
                {complaintStatus === "ready" && !myComplaints.length && (
                  <p className="text-sm">Belum ada komplain.</p>
                )}
                {myComplaintPagination.items.map((c) => (
                  <div
                    key={c.id}
                    className="border rounded-lg p-3 space-y-2 break-words"
                  >
                    <p className="font-semibold">
                      {c.kodeKomplain} <ComplaintBadge label={c.status} />
                    </p>
                    <p className="text-sm">
                      {c.kodeTransaksi} — {c.kategori}
                    </p>
                    <p>{c.pesan}</p>
                    {(c.replies || []).map((r, i) => (
                      <div
                        key={i}
                        className="bg-orange-50 rounded p-2 text-sm text-black"
                      >
                        <strong>{r.role}: </strong>
                        {r.text}
                      </div>
                    ))}
                    <textarea
                      disabled={c.status === "Selesai" || complaintBusy}
                      maxLength={5000}
                      value={customerReplies[c.id] || ""}
                      onChange={(e) =>
                        setCustomerReplies((prev) => ({
                          ...prev,
                          [c.id]: e.target.value,
                        }))
                      }
                      placeholder="Tulis balasan..."
                      className="w-full border rounded-lg p-2 text-black placeholder:text-gray-500"
                    />
                    <button
                      onClick={() => replyCustomer(c.id)}
                      disabled={
                        complaintBusy ||
                        c.status === "Selesai" ||
                        !customerReplies[c.id]?.trim()
                      }
                      className="bg-orange-500 disabled:opacity-50 text-white rounded-lg px-3 py-2 text-sm"
                    >
                      {c.status === "Selesai"
                        ? "Tiket ditutup"
                        : "Kirim balasan"}
                    </button>
                  </div>
                ))}
                <Pagination data={myComplaintPagination} />
                <button
                  onClick={openComplaint}
                  className="text-orange-600 font-medium text-sm"
                >
                  Ajukan komplain
                </button>
              </div>
            )}
            {accountPage === "history" && (
              <div className="bg-white rounded-xl shadow p-5">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Riwayat Transaksi
                </h3>
                {historyStatus === "loading" && (
                  <p className="text-sm text-gray-600 mb-3">
                    Memuat riwayat...
                  </p>
                )}
                {historyStatus === "error" && (
                  <button
                    className="text-sm text-orange-700 mb-3"
                    onClick={() => setHistoryAttempt((n) => n + 1)}
                  >
                    Gagal memuat riwayat. Coba lagi.
                  </button>
                )}
                {transactions.length === 0 && historyStatus === "ready" ? (
                  <p className="text-sm text-gray-600 text-center py-6">
                    Belum ada transaksi. Yuk top up pertama kamu!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {historyPagination.items.map((trx) => (
                      <div
                        key={trx.id}
                        className="grid grid-cols-[3rem_minmax(0,1fr)] items-start gap-3 border border-gray-100 rounded-lg p-3 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,12rem)]"
                      >
                        <img
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            if (!e.currentTarget.src.startsWith("data:"))
                              e.currentTarget.src =
                                "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Crect width=%27160%27 height=%27160%27 fill=%27%23fff1e6%27/%3E%3Ctext x=%2780%27 y=%2785%27 text-anchor=%27middle%27 fill=%27%23c2410c%27%3EBeliyu%3C/text%3E%3C/svg%3E";
                          }}
                          src={trx.gambar}
                          alt={trx.game}
                          className="w-12 h-12 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <div className="font-medium text-gray-800 text-sm">
                            {trx.game}
                          </div>
                          <div className="text-xs text-gray-500">
                            {trx.nominal} • {trx.tanggal}
                          </div>
                          <div className="text-xs text-gray-600">
                            {trx.kodeTransaksi}
                          </div>
                        </div>
                        <div className="col-span-2 min-w-0 border-t border-gray-100 pt-3 text-right md:col-span-1 md:border-t-0 md:pt-0">
                          <div className="text-orange-600 font-semibold text-sm">
                            Rp {trx.harga.toLocaleString("id-ID")}
                          </div>
                          <span className="flex flex-wrap justify-end gap-1 text-xs text-green-600 mb-1">
                            <Status label={payLabel(trx)} />{" "}
                            <Status label={topLabel(trx)} />
                          </span>
                          <button
                            onClick={() => openTracked(trx)}
                            className="text-xs text-red-500 underline"
                          >
                            Lihat Detail
                          </button>
                        </div>
                      </div>
                    ))}
                    <Pagination data={historyPagination} />
                  </div>
                )}
              </div>
            )}
          </>
        </section>
      )}

      {/* ===== HALAMAN ADMIN (CMS) — REDESIGN ===== */}
      {active === "Admin" && isAdmin && (
        <div className="bg-gray-100 min-h-[calc(100vh-72px)]">
          <section className="w-full max-w-[1920px] 2xl:max-w-[92vw] mx-auto px-4 lg:px-8 2xl:px-12 py-8 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Panel Admin
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Kelola produk, pembayaran, dan komplain customer Beliyu
                </p>
                {historyStatus === "loading" && (
                  <p className="text-sm text-gray-600">Memuat transaksi...</p>
                )}
                {historyStatus === "error" && (
                  <button
                    className="text-sm text-orange-700"
                    onClick={() => setHistoryAttempt((n) => n + 1)}
                  >
                    Gagal memuat transaksi. Coba lagi.
                  </button>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="text-sm border border-red-400 text-red-500 hover:bg-red-50 bg-white px-4 py-2 rounded-lg font-medium shrink-0"
              >
                Logout
              </button>
            </div>

            {/* Tab menu — warna oranye, sesuai brand */}
            <div className="flex gap-2 overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100 p-1.5">
              {ADMIN_TABS.map((tab) => {
                const badge =
                  tab.key === "Pembayaran"
                    ? jumlahPembayaranPending
                    : tab.key === "Komplain"
                      ? jumlahKomplainBelumSelesai
                      : 0;
                const isActiveTab = activeAdminPage === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveAdminPage(tab.key)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                      isActiveTab
                        ? "bg-orange-500 text-white shadow"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <span>{tab.icon}</span>
                    {tab.label}
                    {badge > 0 && (
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                          isActiveTab
                            ? "bg-white/25 text-white"
                            : "bg-red-500 text-white"
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* ===== DASHBOARD ===== */}
            {activeAdminPage === "Dashboard" && (
              <div className="space-y-5 text-black">
                <div>
                  <h2 className="text-xl font-bold">Dashboard Admin</h2>
                  <p className="text-sm text-gray-700">
                    Ringkasan transaksi simulasi Beliyu. Tidak ada penerimaan
                    uang sungguhan.
                  </p>
                </div>
                {historyStatus !== "ready" && (
                  <p role="status" className="text-sm text-gray-700">
                    {historyStatus === "error"
                      ? "Gagal memuat transaksi. Sistem akan mencoba kembali."
                      : "Memuat statistik transaksi..."}
                  </p>
                )}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {dashboardCards.map(([label, value, icon, color]) => (
                    <div
                      key={label}
                      className="min-w-0 bg-white border border-gray-200 rounded-xl p-3 sm:p-5 shadow-sm"
                    >
                      <span className="text-xl" aria-hidden="true">
                        {icon}
                      </span>
                      <p className="text-xs sm:text-sm text-gray-700 mt-2">
                        {label}
                      </p>
                      <p
                        className={`text-lg sm:text-2xl font-bold break-words ${color}`}
                      >
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
                <section className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 space-y-3">
                  <h3 className="font-bold">Ringkasan transaksi simulasi</h3>
                  {[
                    ["Berhasil", paidOrders.length, "bg-green-600"],
                    ["Kedaluwarsa", expiredOrders.length, "bg-red-600"],
                    ["Menunggu", pendingOrders.length, "bg-orange-500"],
                  ].map(([label, count, color]) => (
                    <div key={label}>
                      <div className="flex justify-between text-sm">
                        <span>{label}</span>
                        <span>{metric(count)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 overflow-hidden mt-1">
                        <div
                          className={`h-full ${color}`}
                          style={{
                            width: `${historyReady && dashboardOrders.length ? (count / dashboardOrders.length) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <p className="text-xs text-gray-700">
                    Statistik berdasarkan transaksi yang masih tersimpan di
                    database.
                  </p>
                </section>
                <section className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold">Grafik penjualan simulasi</h3>
                    <div className="flex gap-2">
                      {[7, 30].map((n) => (
                        <button
                          key={n}
                          type="button"
                          aria-pressed={dashboardPeriod === n}
                          onClick={() => setDashboardPeriod(n)}
                          className={`px-3 py-2 rounded-lg text-sm ${dashboardPeriod === n ? "bg-orange-500 text-white" : "bg-gray-100 text-black"}`}
                        >
                          {n} hari
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-lg font-bold text-orange-600">
                    {metric(
                      rupiah(revenueDays.reduce((sum, d) => sum + d.amount, 0)),
                    )}
                  </p>
                  <div className="overflow-x-auto" hidden={!historyReady}>
                    <div
                      className="flex items-end gap-2 h-48 border-b border-gray-300"
                      style={{ minWidth: dashboardPeriod === 30 ? 780 : 260 }}
                    >
                      {revenueDays.map((d) => (
                        <div
                          key={d.key}
                          className="flex-1 min-w-0 flex flex-col items-center justify-end h-full gap-1"
                          title={`${d.label}: ${rupiah(d.amount)}`}
                        >
                          <span className="text-[10px] text-black">
                            {d.amount ? d.amount.toLocaleString("id-ID") : "0"}
                          </span>
                          <div
                            className="bg-orange-500 rounded-t w-full max-w-10"
                            style={{
                              height: `${(d.amount / chartMax) * 70}%`,
                              minHeight: 2,
                            }}
                          />
                          <span className="text-[10px] text-black whitespace-nowrap">
                            {d.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-700">
                    Berdasarkan tanggal konfirmasi QR (zona waktu perangkat).
                    Bukan pendapatan nyata.
                  </p>
                </section>
                <section className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 space-y-3">
                  <h3 className="font-bold">Produk terlaris</h3>
                  {!historyReady && (
                    <p className="text-sm text-gray-700">
                      Data transaksi belum tersedia.
                    </p>
                  )}
                  {historyReady && !bestGames.length && (
                    <p className="text-sm text-gray-700">
                      Belum ada pembayaran simulasi berhasil.
                    </p>
                  )}
                  {historyReady &&
                    bestGames.map(([name, count], i) => (
                      <div key={name}>
                        <div className="flex justify-between gap-2 text-sm">
                          <span>
                            {i + 1}. {name}
                          </span>
                          <span>{count} pesanan</span>
                        </div>
                        <div className="bg-gray-100 h-2 rounded-full mt-2 overflow-hidden">
                          <div
                            className="bg-orange-500 h-full rounded-full"
                            style={{
                              width: `${(count / bestGames[0][1]) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                </section>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <section className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between gap-2">
                      <h3 className="font-bold">Transaksi terbaru</h3>
                      <button
                        onClick={() => goAdmin("Pembayaran", "")}
                        className="text-sm text-orange-700"
                      >
                        Lihat semua →
                      </button>
                    </div>
                    {!pembayaranMasuk.length && (
                      <p className="text-sm text-gray-700">
                        Belum ada transaksi.
                      </p>
                    )}
                    {pembayaranMasuk.slice(0, 5).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => goAdmin("Pembayaran", p.trxId)}
                        className="w-full text-left border-t pt-3 flex justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-gray-700 break-all">
                            {p.trxId}
                          </p>
                          <p className="font-medium">{p.game}</p>
                          <p className="text-xs text-gray-700">
                            <Status label={payLabel(p)} />{" "}
                            <Status label={topLabel(p)} />
                          </p>
                        </div>
                        <span className="text-sm font-bold text-orange-700 shrink-0">
                          {rupiah(p.harga)}
                        </span>
                      </button>
                    ))}
                  </section>
                  <section className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between gap-2">
                      <h3 className="font-bold">Komplain terbaru</h3>
                      <button
                        onClick={() => goAdmin("Komplain", "")}
                        className="text-sm text-orange-700"
                      >
                        Lihat semua →
                      </button>
                    </div>
                    {!daftarKomplain.length && (
                      <p className="text-sm text-gray-700">
                        Belum ada komplain.
                      </p>
                    )}
                    {daftarKomplain.slice(0, 5).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => goAdmin("Komplain", c.kodeKomplain)}
                        className="w-full text-left border-t pt-3 flex justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-medium">{c.kategori}</p>
                          <p className="text-xs text-gray-700 break-all">
                            {c.email}
                          </p>
                        </div>
                        <ComplaintBadge label={c.status} />
                      </button>
                    ))}
                  </section>
                </div>
              </div>
            )}

            {/* ===== KELOLA PRODUK ===== */}
            {activeAdminPage === "Produk" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                  <h3 className="font-semibold text-gray-800">
                    Kelola Produk (Game)
                  </h3>
                  <p className="text-xs text-gray-600">
                    Produk nonaktif tidak tampil kepada pelanggan.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={searchProduk}
                      onChange={(e) => setSearchProduk(e.target.value)}
                      placeholder="Cari nama game..."
                      className="bg-gray-100 rounded-lg px-3 py-2 text-sm  outline-none w-full sm:w-56 text-black placeholder:text-gray-500"
                    />
                    <button
                      disabled={productBusy || catalogStatus !== "ready"}
                      onClick={bukaTambahProduk}
                      className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg shrink-0"
                    >
                      + Tambah Produk
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b">
                        <th className="pb-2 pr-4">Game</th>
                        <th className="pb-2 pr-4">Publisher</th>
                        <th className="pb-2 pr-4">Jumlah Nominal</th>
                        <th className="pb-2">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {gamesTersaring.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="text-center text-gray-600 py-6"
                          >
                            Game "{searchProduk}" gak ditemukan.
                          </td>
                        </tr>
                      )}
                      {productPagination.items.map((game) => (
                        <tr key={game.id} className="border-b last:border-0">
                          <td className="py-2 pr-4 flex items-center gap-2">
                            <img
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                if (!e.currentTarget.src.startsWith("data:"))
                                  e.currentTarget.src =
                                    "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Crect width=%27160%27 height=%27160%27 fill=%27%23fff1e6%27/%3E%3Ctext x=%2780%27 y=%2785%27 text-anchor=%27middle%27 fill=%27%23c2410c%27%3EBeliyu%3C/text%3E%3C/svg%3E";
                              }}
                              src={game.gambar}
                              alt={game.nama}
                              className="w-8 h-8 rounded object-cover"
                            />
                            <span className="text-gray-800">
                              {game.nama}{" "}
                              <span className="text-xs text-gray-500">
                                ({game.isActive ? "Aktif" : "Nonaktif"})
                              </span>
                            </span>
                          </td>
                          <td className="py-2 pr-4 text-gray-600">
                            {game.publisher}
                          </td>
                          <td className="py-2 pr-4 text-gray-600">
                            {(nominalByGame[game.id] || []).length} paket
                          </td>
                          <td className="py-2">
                            <button
                              disabled={
                                productBusy || catalogStatus !== "ready"
                              }
                              onClick={() => bukaEditProduk(game)}
                              className="text-orange-600 font-medium mr-3"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => bukaKelolaNominal(game)}
                              className="text-blue-600 font-medium mr-3"
                            >
                              Kelola Nominal
                            </button>

                            <button
                              disabled={
                                productBusy || catalogStatus !== "ready"
                              }
                              onClick={() => hapusProduk(game.id)}
                              className="text-red-500 font-medium"
                            >
                              {game.isActive ? "Nonaktifkan" : "Aktifkan"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination data={productPagination} />

                {/* ===== MODAL TAMBAH / EDIT PRODUK ===== */}
                {modalProduk && (
                  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[70] p-3 sm:p-4 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-5 max-h-[85dvh] overflow-y-auto overscroll-contain">
                      <h3 className="font-semibold text-gray-800 mb-4">
                        {modalProduk.mode === "tambah"
                          ? "Tambah Produk Baru"
                          : "Edit Produk"}
                      </h3>
                      <form onSubmit={simpanProduk} className="space-y-3">
                        <div>
                          <label className="text-sm text-gray-600 mb-1 block">
                            Nama Game
                          </label>
                          <input
                            type="text"
                            required
                            value={formNamaGame}
                            onChange={(e) => setFormNamaGame(e.target.value)}
                            placeholder="Contoh: Call of Duty Mobile"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm  outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-600 mb-1 block">
                            Publisher
                          </label>
                          <input
                            type="text"
                            required
                            value={formPublisherGame}
                            onChange={(e) =>
                              setFormPublisherGame(e.target.value)
                            }
                            placeholder="Contoh: Activision"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm  outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                          />
                        </div>
                        <div>
                          <label
                            className="text-sm text-gray-600 mb-1 block"
                            htmlFor="product-image"
                          >
                            Gambar Produk
                          </label>
                          {(imagePreview || formGambarGame) && (
                            <img
                              src={imagePreview || formGambarGame}
                              alt="Preview gambar produk"
                              className="w-32 h-32 object-contain rounded-lg border border-gray-200 mb-2"
                            />
                          )}
                          <input
                            id="product-image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={productBusy}
                            onChange={chooseProductImage}
                            className="w-full border border-gray-200 rounded-lg p-2 text-sm text-black file:mr-3 file:border-0 file:rounded-md file:bg-orange-100 file:text-orange-700 file:px-3 file:py-2"
                          />
                          <p className="text-xs text-gray-600 mt-1">
                            JPG, PNG, WEBP • Maksimal 5 MB. Saat edit, pilih
                            file hanya jika ingin mengganti gambar.
                          </p>
                        </div>
                        <label className="block text-sm text-black">
                          <input
                            type="checkbox"
                            checked={formNumeric}
                            onChange={(e) => setFormNumeric(e.target.checked)}
                          />{" "}
                          ID pengguna numerik
                        </label>
                        <label className="block text-sm text-black">
                          <input
                            type="checkbox"
                            checked={formZone}
                            onChange={(e) => setFormZone(e.target.checked)}
                          />{" "}
                          Wajib ID zona numerik
                        </label>
                        <div className="flex gap-2 pt-2">
                          <button
                            type="button"
                            onClick={tutupModalProduk}
                            disabled={productBusy}
                            className="flex-1 border border-gray-300 text-gray-600 py-2 rounded-lg text-sm font-medium"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            disabled={productBusy || catalogStatus !== "ready"}
                            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm font-medium"
                          >
                            Simpan
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
                {/* ===== MODAL KELOLA NOMINAL ===== */}
                {modalNominalGameId && (
                  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[70] p-3 sm:p-4 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-5 max-h-[85dvh] overflow-y-auto overscroll-contain">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-800">
                          Kelola Nominal —{" "}
                          {games.find((g) => g.id === modalNominalGameId)?.nama}
                        </h3>
                        <button
                          onClick={() => setModalNominalGameId(null)}
                          className="text-gray-600 text-sm"
                        >
                          ✕
                        </button>
                      </div>

                      {/* Daftar nominal yang udah ada */}
                      <div className="space-y-2 max-h-48 overflow-y-auto mb-4">
                        {(nominalByGame[modalNominalGameId] || []).map(
                          (item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between border border-gray-100 rounded-lg p-2 text-sm"
                            >
                              <div>
                                <span className="text-gray-800 font-medium">
                                  {item.label} (
                                  {item.isActive ? "Aktif" : "Nonaktif"})
                                </span>
                                <span className="text-orange-600 ml-2">
                                  Rp {item.harga.toLocaleString("id-ID")}
                                </span>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => mulaiEditNominal(item)}
                                  className="text-orange-600 text-xs font-medium"
                                >
                                  Edit
                                </button>
                                <button
                                  disabled={
                                    productBusy || catalogStatus !== "ready"
                                  }
                                  onClick={() => hapusNominal(item.id)}
                                  className="text-red-500 text-xs font-medium"
                                >
                                  {item.isActive ? "Nonaktifkan" : "Aktifkan"}
                                </button>
                              </div>
                            </div>
                          ),
                        )}
                      </div>

                      {/* Form tambah / edit nominal */}
                      <form
                        onSubmit={simpanNominal}
                        className="border-t pt-4 space-y-2"
                      >
                        <p className="text-xs text-gray-500">
                          {editingNominalId
                            ? "Edit paket nominal"
                            : "Tambah paket nominal baru"}
                        </p>
                        <input
                          type="text"
                          required
                          value={formLabelNominal}
                          onChange={(e) => setFormLabelNominal(e.target.value)}
                          placeholder="Contoh: 500 Diamonds"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm  outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                        />
                        <input
                          type="number"
                          required
                          min="1"
                          step="1"
                          value={formHargaNominal}
                          onChange={(e) => setFormHargaNominal(e.target.value)}
                          placeholder="Harga (contoh: 100000)"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm  outline-none focus:border-orange-400 text-black placeholder:text-gray-500"
                        />
                        <button
                          type="submit"
                          disabled={productBusy || catalogStatus !== "ready"}
                          className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm font-medium"
                        >
                          {editingNominalId
                            ? "Simpan Perubahan"
                            : "+ Tambah Nominal"}
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ===== APPROVE PEMBAYARAN ===== */}
            {activeAdminPage === "Pembayaran" && (
              <div className="space-y-4 text-gray-800">
                <h3 className="text-xl font-bold">Manajemen Transaksi</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    ["Total transaksi", pembayaranMasuk.length],
                    ["Menunggu pembayaran", jumlahPembayaranPending],
                    [
                      "Top up diproses",
                      pembayaranMasuk.filter(
                        (p) => p.topStatus === "processing",
                      ).length,
                    ],
                    ["Komplain aktif", jumlahKomplainBelumSelesai],
                  ].map(([label, n]) => (
                    <div key={label} className="bg-white border rounded-xl p-4">
                      <p className="text-xs text-gray-500">{label}</p>
                      <b className="text-2xl text-orange-600">{n}</b>
                    </div>
                  ))}
                </div>
                <div className="bg-white rounded-xl p-4 space-y-3">
                  <input
                    value={searchPembayaran}
                    onChange={(e) => setSearchPembayaran(e.target.value)}
                    placeholder="Cari kode transaksi, email, game..."
                    className="w-full bg-gray-100 rounded-lg p-3 text-black placeholder:text-gray-500"
                  />
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Semua",
                      "Menunggu pembayaran",
                      "Kedaluwarsa",
                      "Pembayaran berhasil",
                      "Konfirmasi simulasi berhasil",
                      "Ditolak",
                      "Top up gagal",
                      "Pemeriksaan ulang",
                      "Proses top up",
                      "Komplain",
                    ].map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilterPay(f)}
                        className={`rounded-lg px-3 py-2 text-sm ${filterPay === f ? "bg-orange-500 text-white" : "bg-gray-100"}`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  {!pembayaranTersaring.length && (
                    <p className="text-gray-500">Tidak ada transaksi.</p>
                  )}
                  {paymentPagination.items.map((p) => (
                    <div key={p.id} className="border rounded-xl p-4 space-y-2">
                      <div className="flex justify-between flex-wrap gap-2">
                        <b>{p.trxId}</b>
                        <b className="text-orange-600">
                          Rp {p.harga.toLocaleString("id-ID")}
                        </b>
                      </div>
                      <p>
                        {p.game} — {p.nominal}
                      </p>
                      <p className="text-sm text-gray-500">
                        {p.pemesan} · {p.waktu}
                      </p>
                      <p className="text-sm">
                        ID game: {p.userId || "—"} / Zona: {p.zoneId || "—"}
                      </p>
                      <p>
                        Pembayaran: <Status label={payLabel(p)} />{" "}
                        {p.simulation && (
                          <span className="text-xs text-gray-600">
                            (Simulasi)
                          </span>
                        )}
                      </p>
                      <p>
                        Top up: <Status label={topLabel(p)} />
                      </p>
                      {p.reason && <p className="text-red-600">{p.reason}</p>}
                      {(p.audit || []).map((a, i) => (
                        <p key={i} className="text-xs text-gray-600">
                          {new Date(a.at).toLocaleString("id-ID")} — {a.text}
                        </p>
                      ))}
                      <div className="flex flex-wrap gap-2">
                        {!p.simulation &&
                          ["pending", "unpaid", "expired", "review"].includes(
                            p.status,
                          ) && (
                            <>
                              <button
                                onClick={() => approvePembayaran(p.id)}
                                className="bg-green-600 text-white rounded-lg px-3 py-2"
                              >
                                ACC pembayaran
                              </button>
                              <button
                                onClick={() => rejectPembayaran(p.id)}
                                className="border border-red-500 text-red-600 rounded-lg px-3 py-2"
                              >
                                Tolak
                              </button>
                            </>
                          )}
                        {p.status === "approved" &&
                          p.topStatus === "processing" && (
                            <>
                              <button
                                onClick={() => changeTop(p.id, "done")}
                                className="bg-green-600 text-white rounded-lg px-3 py-2"
                              >
                                Top up berhasil
                              </button>
                              <button
                                onClick={() => changeTop(p.id, "failed")}
                                className="border border-red-500 text-red-600 rounded-lg px-3 py-2"
                              >
                                Top up gagal
                              </button>
                            </>
                          )}
                        {p.status === "rejected" && (
                          <button
                            onClick={() => reviewPayment(p.id)}
                            className="text-orange-600 underline"
                          >
                            Periksa ulang pembayaran
                          </button>
                        )}
                        {p.topStatus === "done" && (
                          <button
                            onClick={() => changeTop(p.id, "review")}
                            className="text-orange-600 underline"
                          >
                            Periksa ulang top up
                          </button>
                        )}
                        {p.topStatus === "review" && (
                          <>
                            <button
                              onClick={() => changeTop(p.id, "done")}
                              className="text-green-700"
                            >
                              Verifikasi berhasil
                            </button>
                            <button
                              onClick={() => changeTop(p.id, "failed")}
                              className="text-red-600"
                            >
                              Verifikasi gagal
                            </button>
                          </>
                        )}
                        {p.topStatus === "failed" && (
                          <button
                            onClick={() => changeTop(p.id, "processing")}
                            className="bg-orange-500 text-white rounded-lg px-3 py-2"
                          >
                            Proses ulang
                          </button>
                        )}
                        {daftarKomplain.some(
                          (c) => c.kodeTransaksi === p.trxId,
                        ) && (
                          <button
                            onClick={() => goAdmin("Komplain", p.trxId)}
                            className="text-orange-600 underline"
                          >
                            Lihat komplain (
                            {
                              daftarKomplain.filter(
                                (c) =>
                                  c.kodeTransaksi === p.trxId &&
                                  c.status !== "Selesai",
                              ).length
                            }{" "}
                            aktif)
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  <Pagination data={paymentPagination} />
                </div>
              </div>
            )}
            {/* ===== KOMPLAIN CUSTOMER ===== */}
            {activeAdminPage === "Komplain" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-800">
                      Komplain Customer
                    </h3>
                    <span className="bg-orange-100 text-orange-600 text-xs font-semibold px-3 py-1 rounded-full">
                      {jumlahKomplainBelumSelesai} Belum Selesai
                    </span>
                  </div>
                  <input
                    type="text"
                    value={searchKomplain}
                    onChange={(e) => setSearchKomplain(e.target.value)}
                    placeholder="Cari no. tiket, email, kategori..."
                    className="bg-gray-100 rounded-lg px-3 py-2 text-sm  outline-none w-full sm:w-64 text-black placeholder:text-gray-500"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                  {["Semua", "Menunggu", "Diproses", "Selesai"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilterCS(f)}
                      className={`p-3 rounded-lg text-sm ${filterCS === f ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-700"}`}
                    >
                      {f}
                      <b className="block text-xl">
                        {
                          daftarKomplain.filter(
                            (c) => f === "Semua" || c.status === f,
                          ).length
                        }
                      </b>
                    </button>
                  ))}
                </div>
                {complaintStatus === "loading" ? (
                  <p className="text-sm text-gray-600">Memuat komplain...</p>
                ) : complaintStatus === "error" ? (
                  <button
                    className="text-orange-600 text-sm"
                    onClick={() => setComplaintRefresh((n) => n + 1)}
                  >
                    Gagal memuat komplain. Coba lagi.
                  </button>
                ) : null}
                {komplainTersaring.length === 0 ? (
                  <p className="text-sm text-gray-600 text-center py-8">
                    {daftarKomplain.length === 0
                      ? "Belum ada komplain dari customer."
                      : `Gak ketemu hasil untuk "${searchKomplain}".`}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {complaintPagination.items.map((item) => (
                      <div
                        key={item.id}
                        className="border border-gray-200 rounded-xl p-4 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
                          <div>
                            <span className="inline-block bg-gray-800 text-white text-xs font-mono font-semibold px-2.5 py-1 rounded-lg">
                              🎫 {item.kodeKomplain}
                            </span>
                            <p className="text-xs text-gray-500 mt-1.5">
                              {item.nama} • {item.email} •{" "}
                              {deletedComplaint(item)
                                ? "Customer - Akun Dihapus"
                                : item.customerType === "guest"
                                  ? "Guest"
                                  : "Customer"}
                            </p>
                          </div>
                          <span className="text-xs text-gray-500">
                            {item.tanggal}{" "}
                            <ComplaintBadge label={item.status} />
                          </span>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-black">
                          <p className="text-sm">
                            <strong>Kategori:</strong> {item.kategori}
                          </p>
                          <p className="text-sm break-all">
                            <strong>ID Transaksi:</strong>{" "}
                            {item.kodeTransaksi || "Tidak dicantumkan"}
                          </p>
                          <p className="text-sm text-black">
                            <strong>Keluhan:</strong>
                            <br />
                            {item.pesan}
                          </p>
                        </div>

                        {pembayaranMasuk
                          .filter((p) => p.trxId === item.kodeTransaksi)
                          .map((p) => (
                            <div
                              key={p.id}
                              className="bg-orange-50 rounded-lg p-3 text-sm text-gray-800"
                            >
                              <p>
                                {p.game} — {p.nominal}
                              </p>
                              <p>
                                <Status label={payLabel(p)} />{" "}
                                <Status label={topLabel(p)} />
                              </p>
                              <button
                                onClick={() => goAdmin("Pembayaran", p.trxId)}
                                className="text-orange-600 underline"
                              >
                                Lihat transaksi terkait
                              </button>
                            </div>
                          ))}
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            Tanggapan Admin
                          </label>
                          {(item.replies || []).map((r, i) => (
                            <p
                              key={i}
                              className="text-sm text-black bg-gray-100 p-3 rounded-lg mt-2"
                            >
                              {r.role}: {r.text}
                            </p>
                          ))}
                          {!deletedComplaint(item) &&
                            item.status !== "Selesai" && (
                              <button
                                type="button"
                                disabled={complaintBusy}
                                onClick={() =>
                                  handleQuickReply(
                                    item.id,
                                    item.status === "Menunggu"
                                      ? "process"
                                      : "resolve",
                                  )
                                }
                                className={`block mt-3 rounded-lg border px-4 py-2 text-sm font-bold disabled:opacity-50 ${item.status === "Menunggu" ? "border-orange-500 text-orange-700" : "border-green-600 text-green-800"}`}
                              >
                                {item.status === "Menunggu"
                                  ? "Terima & Proses Komplain"
                                  : "Selesaikan Komplain"}
                              </button>
                            )}
                          <textarea
                            rows={3}
                            disabled={
                              complaintBusy ||
                              deletedComplaint(item) ||
                              item.status === "Selesai"
                            }
                            maxLength={5000}
                            value={draftTanggapan[item.id] || ""}
                            onChange={(e) =>
                              setDraftTanggapan((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            placeholder="Tulis tanggapan untuk customer..."
                            className="w-full border border-gray-300 rounded-lg p-3 text-sm mt-2 outline-none focus:border-orange-500 text-black placeholder:text-gray-500"
                          />
                          <button
                            disabled={
                              complaintBusy ||
                              deletedComplaint(item) ||
                              item.status === "Selesai"
                            }
                            onClick={() => handleBalasKomplain(item.id)}
                            className="mt-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                          >
                            Kirim Tanggapan
                          </button>
                        </div>

                        <div className="border-t pt-3">
                          <label className="text-sm font-medium text-gray-700 block mb-2">
                            Status Komplain
                          </label>
                          <select
                            disabled={complaintBusy || deletedComplaint(item)}
                            value={item.status}
                            onChange={(e) =>
                              handleStatusKomplain(item.id, e.target.value)
                            }
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-black bg-white disabled:text-black disabled:opacity-100"
                          >
                            <option value="Menunggu">Menunggu</option>
                            <option value="Diproses">Diproses</option>
                            <option value="Selesai">Selesai</option>
                          </select>
                        </div>
                      </div>
                    ))}
                    <Pagination data={complaintPagination} />
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===== HALAMAN PUSAT BANTUAN ===== */}
      {active === "Bantuan" && !isAdmin && (
        <section className="w-full max-w-4xl lg:max-w-6xl mx-auto px-4 lg:px-8 2xl:px-12 py-8 space-y-4 text-gray-800">
          <h2 className="text-2xl font-bold">Pusat Bantuan Beliyu</h2>
          <p className="text-sm text-gray-500">
            Ada kendala dengan pesananmu? Kami siap membantu.
          </p>
          {[
            {
              icon: "📦",
              title: "Lacak Transaksi",
              desc: "Cek status pembayaran dan top up.",
              action: () => openHelpTracking("transaction"),
            },
            {
              icon: "💬",
              title: "Ajukan Komplain",
              desc: "Laporkan kendala terkait pesananmu.",
              action: () => {
                setKategoriKomplain("");
                setKodeTransaksiKomplain("");
                setEmailKomplain("");
                setPesanKomplain("");
                setActive("AjukanKomplain");
              },
            },
            {
              icon: "🎫",
              title: "Lacak Komplain",
              desc: "Cek status tiket dan tanggapan admin.",
              action: () => openHelpTracking("complaint"),
            },
          ].map((item) => (
            <button
              type="button"
              key={item.title}
              onClick={item.action}
              className="w-full flex items-center gap-4 bg-white border border-gray-200 rounded-2xl p-4 text-left shadow-sm hover:border-orange-400"
            >
              <span className="bg-orange-50 rounded-xl p-3 text-xl">
                {item.icon}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-semibold">{item.title}</span>
                <span className="block text-sm text-gray-500 mt-1">
                  {item.desc}
                </span>
              </span>
              <span className="text-orange-600">›</span>
            </button>
          ))}
        </section>
      )}
      {active === "AjukanKomplain" && !isAdmin && (
        <section className="w-full max-w-4xl lg:max-w-6xl mx-auto px-4 lg:px-8 2xl:px-12 py-8">
          <div className="mb-6">
            <button
              type="button"
              onClick={() => setActive("Bantuan")}
              className="text-orange-600 text-sm font-medium mb-4"
            >
              ← Kembali ke Bantuan
            </button>
            <h2 className="text-2xl font-bold text-gray-800">
              Ajukan Komplain
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Sampaikan kendala yang kamu alami. Tim Beliyu akan membantu
              menyelesaikan masalahmu.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 md:p-7">
            <form onSubmit={handleKirimKomplain} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Jenis Kendala
                </label>
                <select
                  required
                  value={kategoriKomplain}
                  onChange={(e) => setKategoriKomplain(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm text-gray-700 outline-none focus:border-orange-500"
                >
                  <option value="">Pilih jenis kendala</option>
                  <option value="Top Up Belum Masuk">Top Up Belum Masuk</option>
                  <option value="Masalah Pembayaran">Masalah Pembayaran</option>
                  <option value="Kesalahan ID Game">Kesalahan ID Game</option>
                  <option value="Pesanan Bermasalah">Pesanan Bermasalah</option>
                  <option value="Komplain Lainnya">Komplain Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ID Transaksi
                </label>
                <input
                  type="text"
                  value={kodeTransaksiKomplain}
                  onChange={(e) => setKodeTransaksiKomplain(e.target.value)}
                  required={
                    !isLoggedIn || kategoriKomplain !== "Komplain Lainnya"
                  }
                  placeholder="Contoh: BLY-SIM-..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm  outline-none focus:border-orange-500 text-black placeholder:text-gray-500"
                />
                <p className="text-xs text-gray-600 mt-2">
                  {isLoggedIn
                    ? "Masukkan ID transaksi jika komplain berkaitan dengan pembelian."
                    : "Guest wajib memasukkan ID transaksi yang sudah dibayar."}
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Kamu
                </label>
                {isLoggedIn ? (
                  <input
                    type="email"
                    disabled
                    value={loginEmail}
                    className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-3 text-sm text-black placeholder:text-gray-500"
                  />
                ) : (
                  <input
                    type="email"
                    required
                    value={emailKomplain}
                    onChange={(e) => setEmailKomplain(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm  outline-none focus:border-orange-500 text-black placeholder:text-gray-500"
                  />
                )}
                <p className="text-xs text-gray-600 mt-2">
                  Dipakai tim kami buat menghubungi balik soal laporan ini.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Deskripsi Kendala
                </label>
                <textarea
                  required
                  rows={5}
                  value={pesanKomplain}
                  onChange={(e) => setPesanKomplain(e.target.value)}
                  placeholder="Ceritakan masalah yang kamu alami secara lengkap..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm  outline-none focus:border-orange-500 resize-none text-black placeholder:text-gray-500"
                />
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <p className="text-xs text-orange-700">
                  Pastikan informasi yang kamu masukkan sudah benar agar admin
                  dapat membantu memeriksa kendalamu.
                </p>
              </div>

              <button
                type="submit"
                disabled={complaintBusy}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg text-sm transition disabled:opacity-50"
              >
                Kirim Komplain
              </button>
            </form>
          </div>
        </section>
      )}

      <div className="flex-1" aria-hidden="true" />
      {/* ===== FOOTER CUSTOMER ===== */}
      {!isAdmin && !["Login", "Daftar", "LupaPassword"].includes(active) && (
        <footer className="bg-gray-900 text-white mt-12">
          <div className="w-full max-w-[1920px] 2xl:max-w-[92vw] mx-auto px-4 lg:px-8 2xl:px-12 py-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              <div>
                <h2 className="text-2xl font-bold text-orange-500 mb-3">
                  Beliyu
                </h2>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Beliyu merupakan platform top up game yang menyediakan
                  berbagai kebutuhan gaming dengan proses pembelian yang mudah
                  dan praktis.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-3">Menu Utama</h3>
                <div className="flex flex-col gap-2">
                  {["Beranda", "Game", "Favorit", "Akun", "Bantuan"].map(
                    (menu) => (
                      <button
                        key={menu}
                        onClick={() => {
                          navigate(menu);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="text-gray-300 hover:text-orange-500 text-sm text-left transition"
                      >
                        {menu}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-3">Bantuan Customer</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Mengalami kendala saat melakukan top up? Simpan ID transaksi
                  Anda untuk memudahkan proses pemeriksaan oleh admin.
                </p>
                <p className="text-gray-300 text-sm mt-3">
                  Terima kasih telah menggunakan Beliyu.
                </p>
              </div>
            </div>

            <div className="border-t border-gray-700 mt-8 pt-5 text-center">
              <p className="text-gray-400 text-xs">
                © {new Date().getFullYear()} Beliyu. All Rights Reserved.
              </p>
            </div>
          </div>
        </footer>
      )}

      {/* ===== BOTTOM NAVBAR (CUSTOMER SAJA) ===== */}
      {!isAdmin && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] z-20">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.label)}
              className={`flex flex-1 min-h-12 flex-col justify-center gap-1 items-center text-xs ${
                active === item.label ||
                (item.label === "Akun" &&
                  ["Login", "Daftar", "LupaPassword"].includes(active)) ||
                (item.label === "Bantuan" &&
                  ["Lacak", "AjukanKomplain"].includes(active))
                  ? "text-orange-600"
                  : "text-gray-400"
              }`}
            >
              <NavIcon name={item.label} />
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}



