import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ApiRequestState from "../components/ApiRequestState";
import { createActivity, deleteActivity, getActivities, updateActivity } from "../data/api";
import { useApiList } from "../data/useApiList";

const emptyForm = {
  nama: "",
  tanggal: "",
  lokasi: "",
  dokumentasi: [],
};

const getDocumentationImages = (documentation) =>
  Array.isArray(documentation) ? documentation : documentation ? [documentation] : [];

function Kegiatan() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const { data, isLoading, error, reload } = useApiList(getActivities);

  const currentMode = location.pathname.includes("/kegiatan/tambah")
    ? "tambah"
    : location.pathname.includes("/kegiatan/edit/")
      ? "edit"
      : location.pathname.includes("/kegiatan/detail/")
        ? "detail"
        : "list";

  useEffect(() => {
    if (currentMode === "tambah") {
      setForm(emptyForm);
      return;
    }

    const selected = data.find((item) => String(item.id) === String(params.id));
    if (selected) {
      setForm({ ...emptyForm, ...selected });
    }
  }, [data, currentMode, params.id]);

  const filteredData = useMemo(() => {
    return data.filter((item) =>
      `${item.nama} ${item.lokasi}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [data, search]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDocumentationChange = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    if (files.some((file) => !file.type.startsWith("image/"))) {
      alert("File dokumentasi harus berupa gambar.");
      return;
    }

    const currentCount = getDocumentationImages(form.dokumentasi).length;
    const availableSlots = Math.max(0, 5 - currentCount);
    if (files.length > availableSlots) {
      alert(`Maksimal 5 foto dokumentasi. Anda hanya dapat menambahkan ${availableSlots} foto lagi.`);
    }
    if (availableSlots === 0) return;

    Promise.all(
      files.slice(0, availableSlots).map(
        (file) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(new Error(`Gagal membaca file ${file.name}.`));
            reader.readAsDataURL(file);
          })
      )
    )
      .then((images) => {
        setForm((prev) => ({
          ...prev,
          dokumentasi: [...getDocumentationImages(prev.dokumentasi), ...images].slice(0, 5),
        }));
      })
      .catch((error) => {
        console.error("Gagal membaca file dokumentasi kegiatan:", error);
        alert("Dokumentasi kegiatan gagal dibaca. Silakan coba lagi.");
      });
  };

  const removeDocumentationImage = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      dokumentasi: getDocumentationImages(prev.dokumentasi).filter(
        (_, index) => index !== indexToRemove
      ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.nama.trim() || !form.tanggal || !form.lokasi.trim()) {
      alert("Nama kegiatan, tanggal, dan lokasi wajib diisi sebelum disimpan.");
      return;
    }

    if (currentMode === "edit" && params.id) {
      try {
        await updateActivity(params.id, {
          ...form,
          nama: form.nama.trim(),
          lokasi: form.lokasi.trim(),
        });
        navigate("/kegiatan");
      } catch (requestError) {
        console.error("Gagal memperbarui kegiatan:", requestError);
        window.alert(`Kegiatan gagal diperbarui: ${requestError.message}`);
      }
      return;
    }

    try {
      await createActivity({
        ...form,
        nama: form.nama.trim(),
        lokasi: form.lokasi.trim(),
      });
      navigate("/kegiatan");
    } catch (requestError) {
      console.error("Gagal menyimpan kegiatan:", requestError);
      window.alert(`Kegiatan gagal disimpan: ${requestError.message}`);
    }
  };

  const handleDelete = async (id) => {
    const selected = data.find((item) => String(item.id) === String(id));
    if (!selected) return;

    const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus kegiatan "${selected.nama}"?`);
    if (!confirmed) return;

    try {
      await deleteActivity(id);
      if (currentMode !== "list") {
        navigate("/kegiatan");
      }
    } catch (requestError) {
      console.error("Gagal menghapus kegiatan:", requestError);
      window.alert(`Kegiatan gagal dihapus: ${requestError.message}`);
    }
  };

  if (currentMode === "tambah" || currentMode === "edit") {
    const isEdit = currentMode === "edit";
    const documentationImages = getDocumentationImages(form.dokumentasi);

    return (
      <div className="p-6 md:p-8">
        <ApiRequestState isLoading={isLoading} error={error} onRetry={reload} />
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

            <div className="md:col-span-2">
              <label htmlFor="dokumentasi" className="mb-2 block text-sm font-medium text-slate-700">
                Dokumentasi kegiatan
              </label>
              <input
                id="dokumentasi"
                name="dokumentasi"
                type="file"
                accept="image/*"
                multiple
                onChange={handleDocumentationChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition file:mr-4 file:rounded-xl file:border-0 file:bg-cyan-100 file:px-4 file:py-2 file:font-semibold file:text-cyan-700 hover:file:bg-cyan-200"
              />
              <p className="mt-2 text-sm text-slate-500">
                Pilih maksimal 5 foto. {documentationImages.length}/5 foto dipilih.
              </p>
              {documentationImages.length ? (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {documentationImages.map((image, index) => (
                    <div key={`${index}-${image.slice(0, 24)}`} className="relative">
                      <img
                        src={image}
                        alt={`Pratinjau dokumentasi kegiatan ${index + 1}`}
                        className="h-28 w-full rounded-xl object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeDocumentationImage(index)}
                        aria-label={`Hapus foto ${index + 1}`}
                        className="absolute right-1 top-1 rounded-full bg-white/90 px-2 py-1 text-xs font-semibold text-rose-700 shadow"
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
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
          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">{selected.nama}</h2>

          {getDocumentationImages(selected.dokumentasi).length ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {getDocumentationImages(selected.dokumentasi).map((image, index) => (
                <img
                  key={`${index}-${image.slice(0, 24)}`}
                  src={image}
                  alt={`Dokumentasi kegiatan ${selected.nama} ${index + 1}`}
                  className="max-h-[28rem] w-full rounded-2xl object-cover"
                />
              ))}
            </div>
          ) : null}

          <div className="mt-6 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Tanggal</p>
              <p className="mt-2 font-semibold text-slate-800">{selected.tanggal}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Lokasi</p>
              <p className="mt-2 font-semibold text-slate-800">{selected.lokasi}</p>
            </div>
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
              placeholder="Cari kegiatan atau lokasi..."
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
                <th className="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!isLoading && !error && filteredData.length > 0 ? (
                filteredData.map((item, index) => (
                  <tr key={item.id} className="border-t border-slate-200 hover:bg-slate-50/80">
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{item.nama}</td>
                    <td className="px-4 py-3">{item.tanggal}</td>
                    <td className="px-4 py-3">{item.lokasi}</td>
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
              ) : !isLoading && !error ? (
                <tr>
                  <td colSpan="5" className="px-4 py-10 text-center text-slate-500">
                    Tidak ada data kegiatan yang cocok dengan pencarian.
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

export default Kegiatan;
