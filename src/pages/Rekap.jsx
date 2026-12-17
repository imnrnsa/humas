import { useMemo } from "react";
import ApiRequestState from "../components/ApiRequestState";
import { getActivities, getCategories, getNews, getPublications } from "../data/api";
import { useApiList } from "../data/useApiList";

function Rekap() {
  const { data: beritaList, isLoading: newsLoading, error: newsError, reload: reloadNews } = useApiList(getNews);
  const { data: kegiatanList, isLoading: activitiesLoading, error: activitiesError, reload: reloadActivities } = useApiList(getActivities);
  const { data: publikasiList, isLoading: publicationsLoading, error: publicationsError, reload: reloadPublications } = useApiList(getPublications);
  const { data: kategoriData, isLoading: categoriesLoading, error: categoriesError, reload: reloadCategories } = useApiList(getCategories);
  const dataLoading = newsLoading || activitiesLoading || publicationsLoading || categoriesLoading;
  const dataError = newsError || activitiesError || publicationsError || categoriesError;
  const reloadData = () => {
    reloadNews();
    reloadActivities();
    reloadPublications();
    reloadCategories();
  };

  const totalBerita = beritaList.length;
  const totalKegiatan = kegiatanList.length;
  const totalPublikasi = publikasiList.length;
  const totalKategori = new Set(beritaList.map((item) => Number(item.kategori_id))).size;

  const grafikBulanan = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, idx) => {
      const monthIndex = idx;
      const label = new Date(2026, monthIndex, 1).toLocaleString("id-ID", { month: "short" });
      const count = beritaList.filter((item) => {
        const date = new Date(item.tanggal);
        return !Number.isNaN(date.getTime()) && date.getFullYear() === 2026 && date.getMonth() === monthIndex;
      }).length;

      return { label, count };
    });

    return months;
  }, [beritaList]);

  const maxGrafik = Math.max(...grafikBulanan.map((item) => item.count), 1);

  const kategoriSummary = kategoriData.map((kategori) => {
    const total = beritaList.filter((item) => Number(item.kategori_id) === Number(kategori.id)).length;

    return {
      ...kategori,
      total,
    };
  });

  const cards = [
    { label: "Total Berita", value: totalBerita, tone: "from-sky-500 to-blue-600" },
    { label: "Total Kegiatan", value: totalKegiatan, tone: "from-cyan-500 to-blue-600" },
    { label: "Total Publikasi", value: totalPublikasi, tone: "from-blue-500 to-sky-600" },
    { label: "Dokumentasi", value: totalKategori, tone: "from-cyan-400 to-blue-500" },
  ];

  const yearlyStat = [
    { label: "Berita", value: totalBerita },
    { label: "Kegiatan", value: totalKegiatan },
    { label: "Publikasi", value: totalPublikasi },
  ];

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-[0.22em] text-blue-600">Rekap Data</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Data Humas</h1>
      </div>

      <ApiRequestState isLoading={dataLoading} error={dataError} onRetry={reloadData} />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70">
            <div className={`mb-5 inline-flex rounded-2xl bg-gradient-to-br ${card.tone} px-3 py-2 text-lg font-bold text-white`}>
              {card.label.slice(0, 1)}
            </div>
            <p className="text-sm text-slate-500">{card.label}</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">{card.value}</h2>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">Grafik</p>
              <h2 className="mt-2 text-xl font-bold text-slate-900">Data per Bulan</h2>
            </div>
          </div>

          <div className="grid grid-cols-12 items-end gap-3 border-b border-slate-200 pb-4">
            {grafikBulanan.map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <div className="flex h-40 items-end">
                  <div
                    className="w-7 rounded-t-xl bg-gradient-to-t from-[#0876b9] to-[#35b7e5] shadow-sm"
                    style={{ height: `${(item.count / maxGrafik) * 100}%` }}
                    title={`${item.label}: ${item.count}`}
                  />
                </div>
                <span className="text-[10px] font-medium uppercase text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        <aside className="rounded-[28px] border border-blue-800 bg-[#07558a] p-5 text-slate-100 shadow-lg shadow-blue-900/10 md:p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-400">Rekap</p>
          <h2 className="mt-2 text-xl font-bold">Ringkasan Tahun Ini</h2>

          <div className="mt-6 space-y-5">
            {yearlyStat.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                  <span>{item.label}</span>
                  <span>{item.value}</span>
                </div>
                <div className="h-2.5 rounded-full bg-blue-900/40">
                  <div
                    className="h-2.5 rounded-full bg-gradient-to-r from-[#35b7e5] to-[#0876b9]"
                    style={{ width: `${(item.value / Math.max(totalBerita, totalKegiatan, totalPublikasi, 1)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 md:p-6">
          <div className="mb-5">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">Kategori</p>
            <h2 className="mt-2 text-xl font-bold text-slate-900">Kategori Berita</h2>
          </div>

          <div className="space-y-4">
            {kategoriSummary.map((item) => (
              <div key={item.id}>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-700">
                  <span>{item.nama_kategori}</span>
                  <span>{item.total}</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100">
                  <div
                    className="h-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                    style={{ width: `${(item.total / Math.max(totalBerita, 1)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 md:p-6">
          <div className="mb-5">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">Lanjutan</p>
            <h2 className="mt-2 text-xl font-bold text-slate-900">Data Terkini</h2>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl bg-blue-50 p-4 text-sm text-blue-800">
              <div className="font-semibold">Berita terbaru</div>
              <div className="mt-1">{beritaList[0]?.judul || "Belum ada data"}</div>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
              <div className="font-semibold">Kegiatan paling baru</div>
              <div className="mt-1">{kegiatanList[0]?.nama || "Belum ada data"}</div>
            </div>
            <div className="rounded-2xl bg-sky-50 p-4 text-sm text-sky-800">
              <div className="font-semibold">Publikasi terbaru</div>
              <div className="mt-1">{publikasiList[0]?.judul || "Belum ada data"}</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Rekap;
