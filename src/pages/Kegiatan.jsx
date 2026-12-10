import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { kegiatanData } from "../data/dummyData";

const STORAGE_KEY = "kegiatanData";

const emptyForm = {
  nama: "",
  tanggal: "",
  lokasi: "",
  jenis: "Internal",
  deskripsi: "",
  status: "Selesai",
};

const getInitialData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Gagal membaca data kegiatan:", error);
  }

  return kegiatanData;
};

function Kegiatan() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [data, setData] = useState(getInitialData);

  const currentMode = location.pathname.includes("/kegiatan/tambah")
    ? "tambah"
    : location.pathname.includes("/kegiatan/edit/")
      ? "edit"
      : location.pathname.includes("/kegiatan/detail/")
        ? "detail"
        : "list";

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (currentMode === "tambah") {
      setForm(emptyForm);
      return;
    }

    const selected = data.find((item) => String(item.id) === String(params.id));
    if (selected) {
      setForm(selected);
    }
  }, [data, currentMode, params.id]);

  const filteredData = useMemo(() => {
    return data.filter((item) =>
      `${item.nama} ${item.lokasi} ${item.jenis}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [data, search]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.nama.trim() || !form.tanggal || !form.lokasi.trim() || !form.deskripsi.trim()) {
      alert("Mohon lengkapi semua data kegiatan sebelum disimpan.");
      return;
    }

    if (currentMode === "edit" && params.id) {
      setData((prev) =>
        prev.map((item) =>
          String(item.id) === String(params.id)
            ? {
                ...item,
                ...form,
                nama: form.nama.trim(),
                lokasi: form.lokasi.trim(),
                deskripsi: form.deskripsi.trim(),
              }
            : item
        )
      );
      navigate("/kegiatan");
      return;
    }

    const newItem = {
      ...form,
      id: Date.now(),
      nama: form.nama.trim(),
      lokasi: form.lokasi.trim(),
      deskripsi: form.deskripsi.trim(),
    };

    setData((prev) => [newItem, ...prev]);
    navigate("/kegiatan");
  };

  const handleDelete = (id) => {
    const selected = data.find((item) => String(item.id) === String(id));
    if (!selected) return;

    const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus kegiatan "${selected.nama}"?`);
    if (!confirmed) return;

    setData((prev) => prev.filter((item) => String(item.id) !== String(id)));

    if (currentMode !== "list") {
      navigate("/kegiatan");
    }
  };

  if (currentMode === "tambah" || currentMode === "edit") {
    const isEdit = currentMode === "edit";

    return (
      <div className="p-6 md:p-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-blue-600">Kegiatan</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {isEdit ? "Edit Kegiatan" : "Tambah Kegiatan"}
            </h1>
          </div>
          <Link
            to="/kegiatan"
            className="inline-flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Kembali
          </Link>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 md:p-7">
          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="nama" className="mb-2 block text-sm font-medium text-slate-700">
                Nama kegiatan
              </label>
              <input
                id="nama"
                name="nama"
                value={form.nama}
                onChange={handleChange}
                placeholder="Masukkan nama kegiatan"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="tanggal" className="mb-2 block text-sm font-medium text-slate-700">
                Tanggal
              </label>
              <input
                id="tanggal"
                name="tanggal"
                type="date"
                value={form.tanggal}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="lokasi" className="mb-2 block text-sm font-medium text-slate-700">
                Lokasi
              </label>
              <input
                id="lokasi"
                name="lokasi"
                value={form.lokasi}
                onChange={handleChange}
                placeholder="Masukkan lokasi"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="jenis" className="mb-2 block text-sm font-medium text-slate-700">
                Jenis
              </label>
              <select
                id="jenis"
                name="jenis"
                value={form.jenis}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              >
                <option value="Internal">Internal</option>
                <option value="Eksternal">Eksternal</option>
                <option value="Pelatihan">Pelatihan</option>
              </select>
            </div>

            <div>
              <label htmlFor="status" className="mb-2 block text-sm font-medium text-slate-700">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              >
                <option value="Selesai">Selesai</option>
                <option value="Berjalan">Berjalan</option>
                <option value="Terjadwal">Terjadwal</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="deskripsi" className="mb-2 block text-sm font-medium text-slate-700">
                Deskripsi
              </label>
              <textarea
                id="deskripsi"
                name="deskripsi"
                rows="5"
                value={form.deskripsi}
                onChange={handleChange}
                placeholder="Tulis deskripsi kegiatan"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 pt-2">
              <Link
                to="/kegiatan"
                className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                Batal
              </Link>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-2xl bg-[#07558a] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition hover:bg-[#06466f]"
              >
                {isEdit ? "Simpan Perubahan" : "Simpan Kegiatan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (currentMode === "detail") {
    const selected = data.find((item) => String(item.id) === String(params.id));

    if (!selected) {
      return (
        <div className="p-6 md:p-8">
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            Data kegiatan tidak ditemukan.
            <div className="mt-4">
              <Link to="/kegiatan" className="text-sm font-semibold text-blue-700">
                Kembali ke daftar kegiatan
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="p-6 md:p-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-blue-600">Kegiatan</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Detail Kegiatan</h1>
          </div>

          <div className="flex gap-2">
            <Link
              to="/kegiatan"
              className="inline-flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Kembali
            </Link>
            <Link
              to={`/kegiatan/edit/${selected.id}`}
              className="inline-flex items-center rounded-2xl bg-blue-100 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-200"
            >
              Edit
            </Link>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/70 md:p-8">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
              {selected.jenis}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {selected.status}
            </span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">{selected.nama}</h2>

          <div className="mt-6 grid gap-4 text-sm text-slate-600 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Tanggal</p>
              <p className="mt-2 font-semibold text-slate-800">{selected.tanggal}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Lokasi</p>
              <p className="mt-2 font-semibold text-slate-800">{selected.lokasi}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Jenis</p>
              <p className="mt-2 font-semibold text-slate-800">{selected.jenis}</p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">Deskripsi</p>
            <p className="mt-4 whitespace-pre-line text-base leading-7 text-slate-700">
              {selected.deskripsi}
            </p>
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={() => handleDelete(selected.id)}
              className="inline-flex items-center rounded-2xl bg-rose-100 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-200"
            >
              Hapus Kegiatan
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-blue-600">Kegiatan</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Data Kegiatan</h1>
        </div>

        <Link
          to="/kegiatan/tambah"
          className="inline-flex items-center justify-center rounded-2xl bg-[#07558a] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition hover:bg-[#06466f]"
        >
          + Tambah Kegiatan
        </Link>
      </div>

      <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/70 md:p-6">
        <div className="mb-5 max-w-md">
          <label htmlFor="search" className="mb-2 block text-sm font-medium text-slate-700">
            Cari kegiatan
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
            <input
              id="search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kegiatan, lokasi, atau jenis..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full overflow-hidden rounded-2xl text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">No</th>
                <th className="px-4 py-3 font-semibold">Nama</th>
                <th className="px-4 py-3 font-semibold">Tanggal</th>
                <th className="px-4 py-3 font-semibold">Lokasi</th>
                <th className="px-4 py-3 font-semibold">Jenis</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((item, index) => (
                  <tr key={item.id} className="border-t border-slate-200 hover:bg-slate-50/80">
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{item.nama}</td>
                    <td className="px-4 py-3">{item.tanggal}</td>
                    <td className="px-4 py-3">{item.lokasi}</td>
                    <td className="px-4 py-3">{item.jenis}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          item.status === "Selesai"
                            ? "bg-emerald-100 text-emerald-700"
                            : item.status === "Berjalan"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-sky-100 text-sky-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/kegiatan/detail/${item.id}`}
                          className="rounded-xl bg-blue-100 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-200"
                        >
                          Detail
                        </Link>
                        <Link
                          to={`/kegiatan/edit/${item.id}`}
                          className="rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="rounded-xl bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-200"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-slate-500">
                    Tidak ada data kegiatan yang cocok dengan pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Kegiatan;
