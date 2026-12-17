import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ApiRequestState from "../../components/ApiRequestState";
import {
  createNews,
  deleteNews,
  downloadNewsWordFile,
  getCategories,
  getNews,
  updateNews,
} from "../../data/api";
import { useApiList } from "../../data/useApiList";

const emptyForm = {
  judul: "",
  tanggal: "",
  kategori_id: "",
  link: "",
};

const emptyDraftForm = {
  judul: "",
  tanggal: "",
  isi: "",
  wordFileName: "",
};

function Berita() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();

  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [selectedWordFile, setSelectedWordFile] = useState(null);
  const { data: beritaList, isLoading, error, reload } = useApiList(getNews);
  const {
    data: categoryList,
    isLoading: categoriesLoading,
    error: categoryError,
    reload: reloadCategories,
  } = useApiList(getCategories);
  const dataLoading = isLoading || categoriesLoading;
  const dataError = error || categoryError;

  const retryData = () => {
    reload();
    reloadCategories();
  };

  const currentMode = location.pathname === "/berita/draft"
    ? "draftForm"
    : location.pathname === "/berita/draft/daftar"
      ? "draftList"
      : location.pathname.includes("/berita/draft/edit/")
        ? "draftEdit"
        : location.pathname.includes("/berita/tambah")
          ? "tambah"
          : location.pathname.includes("/berita/edit/")
            ? "edit"
            : location.pathname.includes("/berita/detail/")
              ? "detail"
              : "list";

  useEffect(() => {
    if (currentMode === "tambah") {
      setForm(emptyForm);
      setSelectedWordFile(null);
      return;
    }

    if (currentMode === "draftForm") {
      setForm(emptyDraftForm);
      setSelectedWordFile(null);
      return;
    }

    const selectedBerita = beritaList.find(
      (item) => String(item.id) === String(params.id)
    );

    if (selectedBerita) {
      if (currentMode === "draftEdit") {
        setForm({
          ...emptyDraftForm,
          judul: selectedBerita.judul || "",
          tanggal: selectedBerita.tanggal || "",
          isi: selectedBerita.isi || "",
          wordFileName: selectedBerita.wordFileName || "",
        });
      } else {
        setForm({
          ...emptyForm,
          judul: selectedBerita.judul || "",
          tanggal: selectedBerita.tanggal || "",
          kategori_id: selectedBerita.kategori_id ?? "",
          link: selectedBerita.link || "",
        });
      }
      setSelectedWordFile(null);
    }
  }, [beritaList, currentMode, params.id]);

  const hasil = useMemo(() => {
    return beritaList.filter((berita) => {
      const isDraft = currentMode !== "draftList" || berita.status === "Draft";
      return isDraft && berita.judul.toLowerCase().includes(search.toLowerCase());
    });
  }, [beritaList, currentMode, search]);

  const getKategori = (id) => {
    const kategori = categoryList.find((item) => item.id === Number(id));
    return kategori?.nama_kategori || "-";
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "kategori_id" && value ? Number(value) : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.judul.trim() ||
      !form.tanggal ||
      !form.kategori_id
    ) {
      alert("Mohon lengkapi semua data berita sebelum disimpan.");
      return;
    }

    if (currentMode === "edit" && params.id) {
      try {
        await updateNews(params.id, {
          ...form,
          judul: form.judul.trim(),
          link: form.link.trim(),
        });
        navigate("/berita");
      } catch (requestError) {
        console.error("Gagal memperbarui berita:", requestError);
        window.alert(`Berita gagal diperbarui: ${requestError.message}`);
      }
      return;
    }

    try {
      await createNews({
        ...form,
        judul: form.judul.trim(),
        link: form.link.trim(),
        status: "Published",
      });
      navigate("/berita");
    } catch (requestError) {
      console.error("Gagal menyimpan berita:", requestError);
      window.alert(`Berita gagal disimpan: ${requestError.message}`);
    }
  };

  const handleDraftSubmit = async (event) => {
    event.preventDefault();

    if (!form.tanggal || (!form.isi.trim() && !form.wordFileName)) {
      alert("Tanggal dan isi berita atau file Word harus diisi sebelum disimpan.");
      return;
    }

    const selectedBerita = currentMode === "draftEdit"
      ? beritaList.find((item) => String(item.id) === String(params.id))
      : null;
    if (currentMode === "draftEdit" && !selectedBerita) {
      window.alert("Draft berita tidak ditemukan.");
      return;
    }

    const tanggal = form.tanggal;
    const judul = form.wordFileName
      ? form.wordFileName.replace(/\.docx?$/i, "")
      : form.isi.trim().split(/\r?\n/)[0].slice(0, 80) || `Draft berita ${tanggal}`;

    const newBerita = {
      judul,
      tanggal,
      isi: form.isi.trim(),
      wordFileName: form.wordFileName,
      status: selectedBerita?.status || "Draft",
    };

    try {
      if (selectedBerita) {
        await updateNews(selectedBerita.id, newBerita, selectedWordFile);
      } else {
        await createNews(newBerita, selectedWordFile);
      }
      navigate("/berita/draft/daftar");
    } catch (requestError) {
      console.error("Gagal menyimpan draft berita:", requestError);
      window.alert(`Draft berita gagal disimpan: ${requestError.message}`);
    }
  };

  const handleWordFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!/\.docx?$/i.test(file.name)) {
      alert("Pilih dokumen Microsoft Word dengan format .doc atau .docx.");
      event.target.value = "";
      return;
    }

    setSelectedWordFile(file);
    setForm((prev) => ({
      ...prev,
      wordFileName: file.name,
      judul: file.name.replace(/\.docx?$/i, ""),
    }));
  };

  const downloadDraftWord = async (berita) => {
    try {
      const file = await downloadNewsWordFile(berita.id);
      const url = URL.createObjectURL(file);
      const anchor = window.document.createElement("a");
      anchor.href = url;
      anchor.download = berita.wordFileName || `draft-berita-${berita.id}.docx`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (requestError) {
      console.error("Gagal mengunduh file Word draft berita:", requestError);
      window.alert(`File Word gagal diunduh: ${requestError.message}`);
    }
  };

  const handlePublish = async (id) => {
    const berita = beritaList.find((item) => String(item.id) === String(id));
    if (!berita || berita.status !== "Draft") return;

    const confirmed = window.confirm(`Publikasikan berita "${berita.judul}"?`);
    if (!confirmed) return;

    try {
      await updateNews(id, { ...berita, status: "Published" });
      navigate("/berita");
    } catch (requestError) {
      console.error("Gagal memublikasikan berita:", requestError);
      window.alert(`Berita gagal dipublikasikan: ${requestError.message}`);
    }
  };

  const handleDelete = async (id) => {
    const berita = beritaList.find((item) => String(item.id) === String(id));

    if (!berita) return;

    const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus berita "${berita.judul}"?`);
    if (!confirmed) return;

    try {
      await deleteNews(id);
      if (berita.status === "Draft") {
        navigate("/berita/draft/daftar");
      } else if (currentMode !== "list") {
        navigate("/berita");
      }
    } catch (requestError) {
      console.error("Gagal menghapus berita:", requestError);
      window.alert(`Berita gagal dihapus: ${requestError.message}`);
    }
  };

  if (currentMode === "tambah" || currentMode === "edit") {
    const isEdit = currentMode === "edit";

    return (
      <div className="p-6 md:p-8">
        <ApiRequestState isLoading={dataLoading} error={dataError} onRetry={retryData} />
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-cyan-600">Berita</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {isEdit ? "Edit Berita" : "Tambah Berita"}
            </h1>
          </div>

          <Link
            to="/berita"
            className="inline-flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Kembali
          </Link>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 md:p-7">
          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="judul" className="mb-2 block text-sm font-medium text-slate-700">
                Judul berita
              </label>
              <input
                id="judul"
                name="judul"
                value={form.judul}
                onChange={handleChange}
                placeholder="Masukkan judul berita"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100"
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
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              />
            </div>

            <div>
              <label htmlFor="kategori_id" className="mb-2 block text-sm font-medium text-slate-700">
                Kategori
              </label>
              <select
                id="kategori_id"
                name="kategori_id"
                value={form.kategori_id}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              >
                <option value="">Pilih kategori</option>
                {categoryList.map((kategori) => (
                  <option key={kategori.id} value={kategori.id}>
                    {kategori.nama_kategori}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="link" className="mb-2 block text-sm font-medium text-slate-700">
                Link berita
              </label>
              <input
                id="link"
                name="link"
                type="url"
                value={form.link}
                onChange={handleChange}
                placeholder="https://example.com/berita"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 pt-2">
              <Link
                to="/berita"
                className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                Batal
              </Link>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-800"
              >
                {isEdit ? "Simpan Perubahan" : "Simpan Berita"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (currentMode === "draftForm" || currentMode === "draftEdit") {
    const isEdit = currentMode === "draftEdit";

    return (
      <div className="p-6 md:p-8">
        <ApiRequestState isLoading={dataLoading} error={dataError} onRetry={retryData} />
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-cyan-600">Berita</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {isEdit ? "Edit Draft Berita" : "Tambah Draft Berita"}
            </h1>
          </div>
          <Link
            to="/berita/draft/daftar"
            className="inline-flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Kembali
          </Link>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 md:p-7">
          <form onSubmit={handleDraftSubmit} className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="isi" className="mb-2 block text-sm font-medium text-slate-700">
                Isi berita
              </label>
              <textarea
                id="isi"
                name="isi"
                rows="8"
                value={form.isi}
                onChange={handleChange}
                placeholder="Tulis isi berita di sini"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100"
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
                required
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="wordFile" className="mb-2 block text-sm font-medium text-slate-700">
                File Word berita
              </label>
              <input
                id="wordFile"
                name="wordFile"
                type="file"
                accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleWordFileChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition file:mr-4 file:rounded-xl file:border-0 file:bg-cyan-100 file:px-4 file:py-2 file:font-semibold file:text-cyan-700 hover:file:bg-cyan-200"
              />
              <p className="mt-2 text-sm text-slate-500">
                {form.wordFileName
                  ? `File terpilih: ${form.wordFileName}`
                  : "Pilih dokumen Microsoft Word (.doc atau .docx)."}
              </p>
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 pt-2">
              <Link
                to="/berita/draft/daftar"
                className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                Batal
              </Link>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-800"
              >
                {isEdit ? "Simpan Perubahan" : "Simpan Berita"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (currentMode === "detail") {
    const selectedBerita = beritaList.find(
      (item) => String(item.id) === String(params.id)
    );

    if (dataLoading || dataError) {
      return (
        <div className="p-6 md:p-8">
          <ApiRequestState isLoading={dataLoading} error={dataError} onRetry={retryData} />
        </div>
      );
    }

    if (!selectedBerita) {
      return (
        <div className="p-6 md:p-8">
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            Data berita tidak ditemukan.
            <div className="mt-4">
              <Link to="/berita" className="text-sm font-semibold text-cyan-700">
                Kembali ke daftar berita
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
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-cyan-600">Berita</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Detail Berita</h1>
          </div>

          <div className="flex gap-2">
            <Link
              to={selectedBerita.status === "Draft" ? "/berita/draft/daftar" : "/berita"}
              className="inline-flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Kembali
            </Link>
            <Link
              to={selectedBerita.status === "Draft"
                ? `/berita/draft/edit/${selectedBerita.id}`
                : `/berita/edit/${selectedBerita.id}`}
              className="inline-flex items-center rounded-2xl bg-amber-100 px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-200"
            >
              Edit
            </Link>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/70 md:p-8">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                selectedBerita.status === "Published"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {selectedBerita.status}
            </span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">{selectedBerita.judul}</h2>

          {selectedBerita.foto ? (
            <img
              src={selectedBerita.foto}
              alt={`Foto berita: ${selectedBerita.judul}`}
              className="mt-6 max-h-[28rem] w-full rounded-2xl object-cover"
            />
          ) : null}

          <div className="mt-6 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Tanggal</p>
              <p className="mt-2 font-semibold text-slate-800">{selectedBerita.tanggal || "-"}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Kategori</p>
              <p className="mt-2 font-semibold text-slate-800">{getKategori(selectedBerita.kategori_id)}</p>
            </div>
          </div>

          {selectedBerita.link ? (
            <div className="mt-8 rounded-2xl border border-cyan-200 bg-cyan-50 p-5">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan-600">Link Berita</p>
              <a
                href={selectedBerita.link}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex break-all text-base font-medium text-cyan-700 underline decoration-cyan-400 underline-offset-2"
              >
                {selectedBerita.link}
              </a>
            </div>
          ) : null}

          {selectedBerita.wordFileName ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-200 bg-cyan-50 p-5">
              <span className="break-all text-sm font-medium text-cyan-800">
                {selectedBerita.wordFileName}
              </span>
              <button
                type="button"
                onClick={() => downloadDraftWord(selectedBerita)}
                className="inline-flex items-center rounded-2xl bg-blue-100 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-200"
              >
                Unduh File Word
              </button>
            </div>
          ) : null}

          <div className="mt-8 flex justify-end">
            <div className="flex gap-2">
              {selectedBerita.status === "Draft" ? (
                <>
                  <button
                    type="button"
                    onClick={() => handlePublish(selectedBerita.id)}
                    className="inline-flex items-center rounded-2xl bg-emerald-100 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-200"
                  >
                    Publikasikan
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => handleDelete(selectedBerita.id)}
                className="inline-flex items-center rounded-2xl bg-rose-100 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-200"
              >
                Hapus Berita
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isDraftList = currentMode === "draftList";

  return (
    <div className="p-6 md:p-8">
      <ApiRequestState isLoading={dataLoading} error={dataError} onRetry={retryData} />
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-cyan-600">Berita</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            {isDraftList ? "Draft Berita" : "Data Berita"}
          </h1>
        </div>

        <Link
          to={isDraftList ? "/berita/draft" : "/berita/tambah"}
          className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-800"
        >
          {isDraftList ? "+ Tambah Draft Berita" : "+ Tambah Berita"}
        </Link>
      </div>

      <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/70 md:p-6">
        <div className="mb-5 max-w-md">
          <label htmlFor="search" className="mb-2 block text-sm font-medium text-slate-700">
            Cari judul berita
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
            <input
              id="search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul berita..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-700 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full overflow-hidden rounded-2xl text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">No</th>
                <th className="px-4 py-3 font-semibold">Tanggal</th>
                <th className="px-4 py-3 font-semibold">Judul</th>
                {!isDraftList ? (
                  <>
                    <th className="px-4 py-3 font-semibold">Kategori</th>
                  </>
                ) : null}
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!dataLoading && !dataError && hasil.length > 0 ? (
                hasil.map((berita, index) => (
                  <tr key={berita.id} className="border-t border-slate-200 hover:bg-slate-50/80">
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3">{berita.tanggal}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{berita.judul}</td>
                    {!isDraftList ? (
                      <>
                        <td className="px-4 py-3">{getKategori(berita.kategori_id)}</td>
                      </>
                    ) : null}
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          berita.status === "Published"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {berita.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/berita/detail/${berita.id}`}
                          className="rounded-xl bg-cyan-100 px-2.5 py-1.5 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-200"
                        >
                          Detail
                        </Link>
                        <Link
                          to={berita.status === "Draft"
                            ? `/berita/draft/edit/${berita.id}`
                            : `/berita/edit/${berita.id}`}
                          className="rounded-xl bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-200"
                        >
                          Edit
                        </Link>
                        {berita.status === "Draft" ? (
                          <>
                            {berita.wordFileName ? (
                              <button
                                type="button"
                                onClick={() => downloadDraftWord(berita)}
                                className="rounded-xl bg-blue-100 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-200"
                              >
                                Unduh Word
                              </button>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => handlePublish(berita.id)}
                              className="rounded-xl bg-emerald-100 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-200"
                            >
                              Publikasikan
                            </button>
                          </>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => handleDelete(berita.id)}
                          className="rounded-xl bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-200"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : !dataLoading && !dataError ? (
                <tr>
                  <td colSpan={isDraftList ? 5 : 6} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada data berita yang cocok dengan pencarian.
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

export default Berita;