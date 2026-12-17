import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getActivities, getCategories, getNews } from "../data/api";
import { useApiList } from "../data/useApiList";
import Icon from "./Icon";

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value || "Tanggal belum diatur";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const [search, setSearch] = useState("");
  const [menu, setMenu] = useState("");
  const { data: berita, error: newsError, reload: reloadNews } = useApiList(getNews);
  const { data: kegiatan, error: activitiesError, reload: reloadActivities } = useApiList(getActivities);
  const { data: kategoriData, error: categoriesError, reload: reloadCategories } = useApiList(getCategories);
  const dataError = newsError || activitiesError || categoriesError;
  const reloadData = () => {
    reloadNews();
    reloadActivities();
    reloadCategories();
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) setMenu("");
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const results = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    const newsMatches = berita
      .filter((item) => {
        const category = kategoriData.find((kategori) => kategori.id === Number(item.kategori_id));
        return `${item.judul} ${category?.nama_kategori || ""}`
          .toLowerCase()
          .includes(query);
      })
      .slice(0, 4)
      .map((item) => ({
        title: item.judul,
        detail: `${kategoriData.find((kategori) => kategori.id === Number(item.kategori_id))?.nama_kategori || "Berita"} · ${formatDate(item.tanggal)}`,
        to: `/berita/detail/${item.id}`,
        type: "news",
      }));
    const eventMatches = kegiatan
      .filter((item) => `${item.nama} ${item.lokasi || ""}`.toLowerCase().includes(query))
      .slice(0, 4)
      .map((item) => ({
        title: item.nama,
        detail: `${item.lokasi || "Lokasi belum diatur"} · ${formatDate(item.tanggal)}`,
        to: `/kegiatan/detail/${item.id}`,
        type: "calendar",
      }));
    return [...newsMatches, ...eventMatches].slice(0, 6);
  }, [berita, kegiatan, kategoriData, search]);

  const latestNotifications = useMemo(() => [
    ...berita.slice().sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal)).slice(0, 2).map((item) => ({
      title: item.judul,
      detail: `Berita · ${formatDate(item.tanggal)}`,
      to: `/berita/detail/${item.id}`,
      type: "news",
    })),
    ...kegiatan.slice().sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal)).slice(0, 1).map((item) => ({
      title: item.nama,
      detail: `Kegiatan · ${formatDate(item.tanggal)}`,
      to: `/kegiatan/detail/${item.id}`,
      type: "calendar",
    })),
  ], [berita, kegiatan]);

  const openResult = (result) => {
    navigate(result.to);
    setSearch("");
    setMenu("");
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "Enter" && results[0]) {
      event.preventDefault();
      openResult(results[0]);
    }
    if (event.key === "Escape") setSearch("");
  };

  const handleLogout = () => {
    localStorage.removeItem("isLogin");
    navigate("/login");
  };

  return (
    <header ref={headerRef} className="relative z-30 flex min-h-[76px] items-center gap-3 border-b border-blue-100 bg-white/75 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <button
        type="button"
        aria-label="Buka menu"
        onClick={onMenuClick}
        className="rounded-xl p-2 text-[#07558a] transition hover:bg-blue-50 md:hidden"
      >
        <Icon name="menu" />
      </button>

      <div className="relative min-w-0 flex-1">
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          id="global-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={handleSearchKeyDown}
          onFocus={() => setMenu("")}
          placeholder="Cari berita, kegiatan, atau kategori..."
          aria-label="Cari berita dan kegiatan"
          className="w-full max-w-[540px] rounded-full border border-blue-100 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
        />
        {dataError && !search.trim() ? (
          <div className="absolute left-0 top-[calc(100%+6px)] flex items-center gap-2 text-xs text-rose-700" role="alert">
            <span>Gagal memuat data dari database.</span>
            <button type="button" onClick={reloadData} className="font-bold underline">
              Coba lagi
            </button>
          </div>
        ) : null}
        {search.trim() && (
          <div className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 max-w-[540px] overflow-hidden rounded-2xl border border-blue-100 bg-white p-2 shadow-xl shadow-blue-950/10">
            {dataError ? (
              <p className="px-3 py-4 text-sm text-rose-700" role="alert">
                Data pencarian gagal dimuat.{" "}
                <button type="button" onClick={reloadData} className="font-semibold underline">
                  Coba lagi
                </button>
              </p>
            ) : results.length ? results.map((item) => (
              <button
                key={`${item.type}-${item.to}`}
                type="button"
                onClick={() => openResult(item)}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-blue-50"
              >
                <span className="mt-0.5 rounded-lg bg-blue-100 p-2 text-[#0878bc]">
                  <Icon name={item.type} className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-800">{item.title}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{item.detail}</span>
                </span>
              </button>
            )) : (
              <p className="px-3 py-4 text-sm text-slate-500">Tidak ada berita atau kegiatan yang cocok.</p>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">
        <div className="relative">
          <button
            type="button"
            aria-label="Notifikasi"
            aria-expanded={menu === "notifications"}
            onClick={() => setMenu(menu === "notifications" ? "" : "notifications")}
            className="relative rounded-full p-2 text-[#07558a] transition hover:bg-blue-50"
          >
            <Icon name="bell" className="h-[21px] w-[21px]" />
            {latestNotifications.length > 0 && (
              <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-rose-500" />
            )}
          </button>
          {menu === "notifications" && (
            <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(340px,calc(100vw-32px))] rounded-2xl border border-blue-100 bg-white p-3 shadow-xl shadow-blue-950/10">
              <div className="flex items-center justify-between px-2 pb-2">
                <h2 className="text-sm font-bold text-slate-800">Pembaruan terbaru</h2>
                <span className="rounded-full bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700">
                  {latestNotifications.length}
                </span>
              </div>
              {dataError ? (
                <p className="px-2 py-3 text-sm text-rose-700" role="alert">
                  Notifikasi gagal dimuat dari database.
                  <button type="button" onClick={reloadData} className="ml-1 font-semibold underline">
                    Coba lagi
                  </button>
                </p>
              ) : latestNotifications.length ? latestNotifications.map((item) => (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => openResult(item)}
                  className="block w-full rounded-xl px-2 py-2.5 text-left hover:bg-blue-50"
                >
                  <span className="block truncate text-sm font-semibold text-slate-800">{item.title}</span>
                  <span className="mt-1 block text-xs text-slate-500">{item.detail}</span>
                </button>
              )) : <p className="px-2 py-3 text-sm text-slate-500">Belum ada pembaruan.</p>}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            aria-expanded={menu === "profile"}
            onClick={() => setMenu(menu === "profile" ? "" : "profile")}
            className="flex items-center gap-2 rounded-full p-1 transition hover:bg-blue-50 sm:gap-2.5 sm:pr-2"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#0c92d0] to-[#07558a] text-sm font-bold text-white shadow-sm">
              A
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs text-slate-500">Halo,</span>
              <span className="block text-sm font-bold leading-4 text-[#123f68]">Admin</span>
            </span>
            <Icon name="chevron" className="hidden h-4 w-4 text-[#07558a] sm:block" />
          </button>
          {menu === "profile" && (
            <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-56 rounded-2xl border border-blue-100 bg-white p-2 shadow-xl shadow-blue-950/10">
              <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="text-sm font-bold text-slate-800">Administrator</p>
                <p className="text-xs text-slate-500">SIRHUMAS Pelindo</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Icon name="logout" className="h-4 w-4" />
                Keluar dari akun
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
