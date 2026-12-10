import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { beritaData, kegiatanData, kategoriData, publikasiData } from "../data/dummyData";
import { readStoredList } from "../data/readStoredList";

const portImage = "/pelabuhan.png";

function parseLocalDate(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  const date = parseLocalDate(value);
  if (!date) return "Tanggal belum diatur";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function Sparkline({ color, id }) {
  return (
    <svg viewBox="0 0 120 48" className="h-12 w-28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`fill-${id}`} x1="60" y1="8" x2="60" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor={color} stopOpacity=".24" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M1 42C12 40 14 29 24 33s12 7 20-3 13-17 21-9 12 6 19-4 13-3 18 2 10-10 17-11v40H1V42Z" fill={`url(#fill-${id})`} />
      <path d="M1 42C12 40 14 29 24 33s12 7 20-3 13-17 21-9 12 6 19-4 13-3 18 2 10-10 17-11" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Dashboard() {
  const berita = readStoredList("beritaData", beritaData);
  const kegiatan = readStoredList("kegiatanData", kegiatanData);
  const publikasi = readStoredList("publikasiData", publikasiData);
  const latestNews = berita
    .slice()
    .sort((a, b) => (parseLocalDate(b.tanggal)?.getTime() || 0) - (parseLocalDate(a.tanggal)?.getTime() || 0))
    .slice(0, 3);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingEvents = kegiatan
    .filter((item) => {
      const date = parseLocalDate(item.tanggal);
      return date && date >= today;
    })
    .sort((a, b) => parseLocalDate(a.tanggal) - parseLocalDate(b.tanggal))
    .slice(0, 3);

  const stats = [
    {
      label: "Total Berita",
      value: berita.length,
      note: "Seluruh berita terdaftar",
      icon: "news",
      color: "#159ee5",
      tile: "bg-sky-50 text-sky-600",
    },
    {
      label: "Total Kegiatan",
      value: kegiatan.length,
      note: "Agenda tersimpan",
      icon: "calendar",
      color: "#8170f5",
      tile: "bg-violet-50 text-violet-600",
    },
    {
      label: "Draft Berita",
      value: berita.filter((item) => String(item.status).toLowerCase() === "draft").length,
      note: "Menunggu publikasi",
      icon: "folder",
      color: "#ffb436",
      tile: "bg-amber-50 text-amber-600",
    },
    {
      label: "Dokumentasi",
      value: publikasi.length,
      note: "Publikasi terdokumentasi",
      icon: "file",
      color: "#16c6d4",
      tile: "bg-cyan-50 text-cyan-600",
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      <section
        className="relative isolate flex min-h-[220px] overflow-hidden rounded-[22px] bg-[#0874b5] shadow-[0_12px_30px_rgba(7,85,138,0.2)] sm:min-h-[245px] lg:min-h-[250px]"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(0,91,157,.96) 0%, rgba(0,111,184,.86) 39%, rgba(0,111,184,.18) 100%), url("${portImage}")`,
          backgroundPosition: "center 55%",
          backgroundSize: "cover",
        }}
      >
        <div className="absolute -bottom-14 -right-7 h-40 w-72 rotate-[-12deg] rounded-[50%] border-[20px] border-sky-300/30" />
        <div className="relative z-10 flex max-w-2xl flex-col items-start justify-center px-6 py-7 text-white sm:px-10 lg:px-14">
          <p className="text-sm font-semibold tracking-wide text-sky-100 sm:text-base">Selamat Datang di</p>
          <h1 className="mt-1 text-[42px] font-extrabold leading-none tracking-tight sm:text-5xl lg:text-[58px]">
            SIRHUMAS
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-white/95 sm:text-base">
            Kelola informasi Humas Pelindo lebih mudah, cepat, dan terintegrasi.
          </p>
          <Link
            to="/berita"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#07558a] shadow-md transition hover:-translate-y-0.5 hover:bg-sky-50"
          >
            Kelola Berita
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section aria-label="Statistik" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => (
          <article
            key={item.label}
            className="relative flex min-h-[108px] items-center gap-3 overflow-hidden rounded-2xl border border-blue-100/80 bg-white px-4 py-4 shadow-[0_5px_15px_rgba(31,104,161,0.07)] sm:px-4"
          >
            <span className={`z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.tile}`}>
              <Icon name={item.icon} className="h-6 w-6" />
            </span>
            <div className="z-10 min-w-0">
              <p className="truncate text-[13px] font-semibold text-[#193e6a]">{item.label}</p>
              <p className="mt-0.5 text-[26px] font-extrabold leading-7 text-[#153b68]">{item.value}</p>
              <p className="mt-1 truncate text-[11px] text-slate-500">{item.note}</p>
            </div>
            <div className="absolute -bottom-1 right-0 opacity-90">
              <Sparkline color={item.color} id={`stat-${index}`} />
            </div>
          </article>
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.25fr_0.95fr]">
        <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-[0_5px_15px_rgba(31,104,161,0.07)] sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg bg-blue-50 p-2 text-[#0878bc]">
                <Icon name="calendar" />
              </span>
              <h2 className="text-lg font-bold text-[#153b68] sm:text-xl">Kegiatan Mendatang</h2>
            </div>
            <Link to="/kegiatan" className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-blue-700 hover:text-sky-600 sm:text-sm">
              Lihat Semua <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          {upcomingEvents.length ? (
            <div className="divide-y divide-blue-50">
              {upcomingEvents.map((item) => {
                const eventDate = parseLocalDate(item.tanggal);
                const daysToEvent = Math.ceil((eventDate - today) / 86400000);
                return (
                  <Link
                    key={item.id}
                    to={`/kegiatan/detail/${item.id}`}
                    className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <img
                      src={item.gambar || item.foto || portImage}
                      alt=""
                      className="h-24 w-full rounded-xl object-cover sm:h-[96px] sm:w-[132px]"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 font-bold leading-5 text-[#16416f]">{item.nama}</h3>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="calendar" className="h-3.5 w-3.5 text-rose-500" />
                          {formatDate(item.tanggal)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="pin" className="h-3.5 w-3.5 text-blue-600" />
                          {item.lokasi || "Lokasi belum diatur"}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      <Icon name="clock" className="h-3.5 w-3.5" />
                      {daysToEvent <= 7 ? "Dalam 7 Hari" : item.status || "Terjadwal"}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-5 text-center">
              <span className="rounded-full bg-white p-3 text-blue-500 shadow-sm"><Icon name="calendar" /></span>
              <p className="mt-3 text-sm font-semibold text-slate-700">Belum ada kegiatan mendatang</p>
              <p className="mt-1 text-xs text-slate-500">Tambahkan agenda baru agar jadwal tampil di sini.</p>
              <Link to="/kegiatan/tambah" className="mt-3 text-xs font-bold text-blue-700 hover:underline">
                + Tambah Kegiatan
              </Link>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-[0_5px_15px_rgba(31,104,161,0.07)] sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg bg-blue-50 p-2 text-[#0878bc]">
                <Icon name="news" />
              </span>
              <h2 className="text-lg font-bold text-[#153b68] sm:text-xl">Berita Terbaru</h2>
            </div>
            <Link to="/berita" className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-blue-700 hover:text-sky-600 sm:text-sm">
              Lihat Semua <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          {latestNews.length ? (
            <div className="divide-y divide-blue-50">
              {latestNews.map((item) => {
                const category = kategoriData.find((kategori) => kategori.id === Number(item.kategori_id));
                return (
                  <Link
                    key={item.id}
                    to={`/berita/detail/${item.id}`}
                    className="flex items-center gap-3 py-3 first:pt-1 last:pb-0"
                  >
                    <img
                      src={item.gambar || item.foto || portImage}
                      alt=""
                      className="h-[58px] w-[82px] shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-[13px] font-bold leading-[1.35] text-[#173d69]">{item.judul}</h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                        <span>{formatDate(item.tanggal)}</span>
                        <span className="h-1 w-1 rounded-full bg-slate-300" />
                        <span className="font-medium text-blue-700">{category?.nama_kategori || "Berita"}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-blue-200 bg-blue-50/50 text-sm text-slate-500">
              Belum ada berita untuk ditampilkan.
              <Link to="/berita/tambah" className="mt-2 text-xs font-bold text-blue-700 hover:underline">
                + Tambah Berita
              </Link>
            </div>
          )}
        </section>
      </div>

      <footer className="flex flex-col gap-3 rounded-2xl bg-gradient-to-r from-[#07558a] via-[#0878bc] to-[#0c9fd0] px-5 py-4 text-white shadow-[0_8px_20px_rgba(7,85,138,0.16)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/10">
            <Icon name="chart" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-base font-extrabold tracking-wide">SIRHUMAS</p>
            <p className="text-xs text-blue-100">Sistem Informasi Humas Pelindo</p>
          </div>
        </div>
        <p className="text-xs font-medium tracking-wide text-blue-100 sm:text-right">
          Transparan <span className="mx-1 text-white/60">·</span> Terintegrasi <span className="mx-1 text-white/60">·</span> Profesional
        </p>
      </footer>
    </div>
  );
}

export default Dashboard;
