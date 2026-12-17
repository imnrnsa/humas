import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ApiRequestState from "../components/ApiRequestState";
import { createPublication, deletePublication, getPublications, updatePublication } from "../data/api";
import { useApiList } from "../data/useApiList";

const emptyForm = {
  judul: "",
  tanggal: "",
  media: "",
  kategori: "Laporan",
  link: "",
  deskripsi: "",
  status: "Published",
};

function Publikasi() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const { data, isLoading, error, reload } = useApiList(getPublications);

  const currentMode = location.pathname.includes("/publikasi/tambah")
    ? "tambah"
    : location.pathname.includes("/publikasi/edit/")
      ? "edit"
      : location.pathname.includes("/publikasi/detail/")
        ? "detail"
        : "list";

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
      `${item.judul} ${item.media} ${item.kategori}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [data, search]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.judul.trim() || !form.tanggal || !form.media.trim() || !form.deskripsi.trim()) {
      alert("Mohon lengkapi semua data publikasi sebelum disimpan.");
      return;
    }

    if (currentMode === "edit" && params.id) {
      try {
        await updatePublication(params.id, {
          ...form,
          judul: form.judul.trim(),
          media: form.media.trim(),
          deskripsi: form.deskripsi.trim(),
        });
        navigate("/publikasi");
      } catch (requestError) {
        console.error("Gagal memperbarui publikasi:", requestError);
        window.alert(`Publikasi gagal diperbarui: ${requestError.message}`);
      }
      return;
    }

    try {
      await createPublication({
        ...form,
        judul: form.judul.trim(),
        media: form.media.trim(),
        deskripsi: form.deskripsi.trim(),
      });
      navigate("/publikasi");
    } catch (requestError) {
      console.error("Gagal menyimpan publikasi:", requestError);
      window.alert(`Publikasi gagal disimpan: ${requestError.message}`);
    }
  };

  const handleDelete = async (id) => {
    const selected = data.find((item) => String(item.id) === String(id));
    if (!selected) return;

    const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus publikasi "${selected.judul}"?`);
    if (!confirmed) return;

    try {
      await deletePublication(id);
      if (currentMode !== "list") {
        navigate("/publikasi");
      }
    } catch (requestError) {
      console.error("Gagal menghapus publikasi:", requestError);
      window.alert(`Publikasi gagal dihapus: ${requestError.message}`);
    }
  };

  if (currentMode === "tambah" || currentMode === "edit") {
    const isEdit = currentMode === "edit";

    return (
      <div className="p-6 md:p-8">
        <ApiRequestState isLoading={isLoading} error={error} onRetry={reload} />
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-blue-600">Publikasi</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {isEdit ? "Edit Publikasi" : "Tambah Publikasi"}
            </h1>
          </div>
          <Link
            to="/publikasi"
            className="inline-flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Kembali
          </Link>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 md:p-7">
          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="judul" className="mb-2 block text-sm font-medium text-slate-700">
                Judul publikasi
              </label>
              <input
                id="judul"
                name="judul"
                value={form.judul}
                onChange={handleChange}
                placeholder="Masukkan judul publikasi"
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
              <label htmlFor="media" className="mb-2 block text-sm font-medium text-slate-700">
                Media
              </label>
              <input
                id="media"
                name="media"
                value={form.media}
                onChange={handleChange}
                placeholder="Website Resmi / Media Lokal"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="kategori" className="mb-2 block text-sm font-medium text-slate-700">
                Kategori
              </label>
              <select
                id="kategori"
                name="kategori"
                value={form.kategori}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              >
                <option value="Laporan">Laporan</option>
                <option value="Press Release">Press Release</option>
                <option value="Infografis">Infografis</option>
                <option value="Berita">Berita</option>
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
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="link" className="mb-2 block text-sm font-medium text-slate-700">
                Link publikasi
              </label>
              <input
                id="link"
                name="link"
                type="url"
                value={form.link}
                onChange={handleChange}
                placeholder="https://example.com"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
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
                placeholder="Tulis deskripsi publikasi"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 pt-2">
              <Link
                to="/publikasi"
                className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                Batal
              </Link>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-2xl bg-[#07558a] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition hover:bg-[#06466f]"
              >
                {isEdit ? "Simpan Perubahan" : "Simpan Publikasi"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (currentMode === "detail") {
    const selected = data.find((item) => String(item.id) === String(params.id));

    if (isLoading || error) {
      return (
        <div className="p-6 md:p-8">
          <ApiRequestState isLoading={isLoading} error={error} onRetry={reload} />
        </div>
      );
    }

    if (!selected) {
      return (
        <div className="p-6 md:p-8">
          <ApiRequestState isLoading={isLoading} error={error} onRetry={reload} />
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            Data publikasi tidak ditemukan.
            <div className="mt-4">
              <Link to="/publikasi" className="text-sm font-semibold text-blue-700">
                Kembali ke daftar publikasi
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
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-blue-600">Publikasi</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Detail Publikasi</h1>
          </div>

          <div className="flex gap-2">
            <Link
              to="/publikasi"
              className="inline-flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Kembali
            </Link>
            <Link
              to={`/publikasi/edit/${selected.id}`}
              className="inline-flex items-center rounded-2xl bg-blue-100 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-200"
            >
              Edit
            </Link>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/70 md:p-8">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
              {selected.kategori}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {selected.status}
            </span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">{selected.judul}</h2>

          <div className="mt-6 grid gap-4 text-sm text-slate-600 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Tanggal</p>
              <p className="mt-2 font-semibold text-slate-800">{selected.tanggal}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Media</p>
              <p className="mt-2 font-semibold text-slate-800">{selected.media}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Kategori</p>
              <p className="mt-2 font-semibold text-slate-800">{selected.kategori}</p>
            </div>
          </div>

          {selected.link ? (
            <div className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-5">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-blue-600">Link Publikasi</p>
              <a
                href={selected.link}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex break-all text-base font-medium text-blue-700 underline decoration-blue-400 underline-offset-2"
              >
                {selected.link}
              </a>
            </div>
          ) : null}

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
              Hapus Publikasi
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
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-blue-600">Publikasi</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Data Publikasi</h1>
        </div>

        <Link
          to="/publikasi/tambah"
          className="inline-flex items-center justify-center rounded-2xl bg-[#07558a] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition hover:bg-[#06466f]"
        >
          + Tambah Publikasi
        </Link>
      </div>

      <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/70 md:p-6">
        <div className="mb-5 max-w-md">
          <label htmlFor="search" className="mb-2 block text-sm font-medium text-slate-700">
            Cari publikasi
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
            <input
              id="search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, media, atau kategori..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full overflow-hidden rounded-2xl text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">No</th>
                <th className="px-4 py-3 font-semibold">Judul</th>
                <th className="px-4 py-3 font-semibold">Tanggal</th>
                <th className="px-4 py-3 font-semibold">Media</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!isLoading && !error && filteredData.length > 0 ? (
                filteredData.map((item, index) => (
                  <tr key={item.id} className="border-t border-slate-200 hover:bg-slate-50/80">
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{item.judul}</td>
                    <td className="px-4 py-3">{item.tanggal}</td>
                    <td className="px-4 py-3">{item.media}</td>
                    <td className="px-4 py-3">{item.kategori}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          item.status === "Published"
                            ? "bg-emerald-100 text-emerald-700"
                            : item.status === "Draft"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/publikasi/detail/${item.id}`}
                          className="rounded-xl bg-blue-100 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-200"
                        >
                          Detail
                        </Link>
                        <Link
                          to={`/publikasi/edit/${item.id}`}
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
              ) : !isLoading && !error ? (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-slate-500">
                    Tidak ada data publikasi yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Publikasi;
