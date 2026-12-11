
import { useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import Icon from "./Icon";
import { beritaData, kegiatanData, publikasiData } from "../data/dummyData";
import { readStoredList } from "../data/readStoredList";

const groups = [
  {
    label: "Data Berita",
    icon: "news",
    basePath: "/berita",
    links: [
      { to: "/berita", label: "Semua Berita", end: true },
      { to: "/berita/tambah", label: "Tambah Berita" },
      { to: "/berita/draft", label: "Draft Berita", end: true },
    ],
  },
  {
    label: "Data Kegiatan",
    icon: "calendar",
    basePath: "/kegiatan",
    links: [
      { to: "/kegiatan", label: "Semua Kegiatan", end: true },
      { to: "/kegiatan/tambah", label: "Tambah Kegiatan" },
      { to: "/publikasi", label: "Dokumentasi", end: true },
    ],
  },
  {
    label: "Rekap Data",
    icon: "chart",
    basePath: "/rekap",
    links: [{ to: "/rekap", label: "Ringkasan Data", end: true }],
  },
];

function Sidebar({ open, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const importInputRef = useRef(null);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState("pdf");

  const [expanded, setExpanded] = useState(() => {
    if (location.pathname.startsWith("/berita")) {
      return "Data Berita";
    }

    if (
      location.pathname.startsWith("/kegiatan") ||
      location.pathname.startsWith("/publikasi")
    ) {
      return "Data Kegiatan";
    }

    if (location.pathname.startsWith("/rekap")) {
      return "Rekap Data";
    }

    return "";
  });

  const isValidRecordList = (items, titleKey) => {
    if (!Array.isArray(items)) return false;

    const ids = new Set();
    return items.every((item) => {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item) ||
        (typeof item.id !== "number" && typeof item.id !== "string") ||
        !String(item.id).trim() ||
        typeof item[titleKey] !== "string"
      ) {
        return false;
      }

      const id = String(item.id);
      if (ids.has(id)) return false;
      ids.add(id);
      return true;
    });
  };

  const handleImportChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      let importData;
      try {
        importData = JSON.parse(await file.text());
      } catch (error) {
        console.error("Gagal membaca file JSON untuk impor:", error);
        window.alert("File tidak dapat dibaca. Pilih file JSON data-humas yang valid.");
        return;
      }

      if (
        !importData ||
        typeof importData !== "object" ||
        !isValidRecordList(importData.berita, "judul") ||
        !isValidRecordList(importData.kegiatan, "nama") ||
        !isValidRecordList(importData.publikasi, "judul")
      ) {
        window.alert(
          "Struktur file tidak sesuai. File harus berisi daftar berita, kegiatan, dan publikasi yang valid."
        );
        return;
      }

      const confirmed = window.confirm(
        "Impor ini akan mengganti seluruh data berita, kegiatan, dan publikasi yang tersimpan saat ini. Lanjutkan?"
      );
      if (!confirmed) return;

      const keys = ["beritaData", "kegiatanData", "publikasiData"];
      const lists = [importData.berita, importData.kegiatan, importData.publikasi];
      const previousValues = keys.map((key) => localStorage.getItem(key));

      try {
        keys.forEach((key, index) => {
          localStorage.setItem(key, JSON.stringify(lists[index]));
        });
      } catch (error) {
        console.error("Gagal menyimpan data impor:", error);
        try {
          keys.forEach((key, index) => {
            if (previousValues[index] === null) {
              localStorage.removeItem(key);
            } else {
              localStorage.setItem(key, previousValues[index]);
            }
          });
        } catch (restoreError) {
          console.error("Gagal memulihkan data sebelum impor:", restoreError);
        }
        window.alert("Data gagal diimpor. Periksa ruang penyimpanan browser, lalu coba lagi.");
        return;
      }

      window.alert("Data berhasil diimpor. Halaman akan dimuat ulang.");
      window.location.reload();
    } catch (error) {
      console.error("Gagal memproses file impor:", error);
      window.alert("File gagal diproses. Pastikan file JSON dapat diakses, lalu coba lagi.");
    } finally {
      event.target.value = "";
    }
  };

  const getExportData = () => ({
    exportedAt: new Date().toISOString(),
    berita: readStoredList("beritaData", beritaData),
    kegiatan: readStoredList("kegiatanData", kegiatanData),
    publikasi: readStoredList("publikasiData", publikasiData),
  });

  const downloadFile = (file, fileName) => {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const getExportFileName = (extension) =>
    `data-humas-${new Date().toISOString().slice(0, 10)}.${extension}`;

  const getDocumentSections = (exportData) => [
    { title: "Data Berita", items: exportData.berita },
    { title: "Data Kegiatan", items: exportData.kegiatan },
    { title: "Data Publikasi", items: exportData.publikasi },
  ];

  const getFieldLabel = (key) => ({
    id: "ID",
    tanggal: "Tanggal",
    judul: "Judul",
    nama: "Nama",
    kategori_id: "ID Kategori",
    kategori: "Kategori",
    sumber: "Sumber",
    penulis: "Penulis",
    media: "Media",
    lokasi: "Lokasi",
    jenis: "Jenis",
    status: "Status",
    link: "Link",
    isi: "Isi",
    deskripsi: "Deskripsi",
    foto: "Foto",
  }[key] || key);

  const getFieldValue = (value) => {
    if (typeof value === "string" && value.startsWith("data:image/")) {
      return "Foto tersimpan (gambar tidak disertakan dalam dokumen)";
    }
    if (value === null || value === undefined || value === "") {
      return "-";
    }
    return typeof value === "object" ? JSON.stringify(value) : String(value);
  };

  const createPdf = async (exportData) => {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const left = 14;
    const maxWidth = pageWidth - left * 2;
    let y = 18;

    pdf.setProperties({ title: "Data Humas", subject: "Ekspor Data Humas" });
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text("Laporan Data Humas", left, y);
    y += 8;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text(`Waktu ekspor: ${new Date(exportData.exportedAt).toLocaleString("id-ID")}`, left, y);
    y += 8;

    const addLine = (text, fontSize = 9, bold = false) => {
      pdf.setFont("helvetica", bold ? "bold" : "normal");
      pdf.setFontSize(fontSize);
      const lines = pdf.splitTextToSize(text, maxWidth);
      lines.forEach((line) => {
        if (y > pageHeight - 14) {
          pdf.addPage();
          y = 16;
        }
        pdf.text(line, left, y);
        y += fontSize * 0.48;
      });
    };

    getDocumentSections(exportData).forEach(({ title, items }) => {
      if (y > pageHeight - 24) {
        pdf.addPage();
        y = 16;
      }
      y += 3;
      addLine(title, 14, true);
      y += 2;

      if (!items.length) {
        addLine("Belum ada data.", 9);
        return;
      }

      items.forEach((item, index) => {
        addLine(`${title.slice(5)} ${index + 1}`, 10, true);
        Object.entries(item).forEach(([key, value]) => {
          addLine(`${getFieldLabel(key)}: ${getFieldValue(value)}`);
        });
        y += 3;
      });
    });

    pdf.save(getExportFileName("pdf"));
  };

  const createWordDocument = async (exportData) => {
    const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import("docx");
    const children = [
      new Paragraph({ text: "Laporan Data Humas", heading: HeadingLevel.TITLE }),
      new Paragraph({
        children: [
          new TextRun({ text: "Waktu ekspor: ", bold: true }),
          new TextRun(new Date(exportData.exportedAt).toLocaleString("id-ID")),
        ],
      }),
    ];

    getDocumentSections(exportData).forEach(({ title, items }) => {
      children.push(new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }));

      if (!items.length) {
        children.push(new Paragraph("Belum ada data."));
        return;
      }

      items.forEach((item, index) => {
        children.push(
          new Paragraph({
            text: `${title.slice(5)} ${index + 1}`,
            heading: HeadingLevel.HEADING_2,
          })
        );
        Object.entries(item).forEach(([key, value]) => {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: `${getFieldLabel(key)}: `, bold: true }),
              new TextRun(getFieldValue(value)),
            ],
          }));
        });
      });
    });

    const document = new Document({ sections: [{ children }] });
    const file = await Packer.toBlob(document);
    downloadFile(file, getExportFileName("docx"));
  };

  const handleExport = async () => {
    try {
      const exportData = getExportData();
      if (exportFormat === "pdf") {
        await createPdf(exportData);
      } else {
        await createWordDocument(exportData);
      }
      setIsExportOpen(false);
      onClose();
    } catch (error) {
      console.error("Gagal membuat dokumen ekspor:", error);
      window.alert("Dokumen ekspor gagal dibuat. Silakan coba lagi.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isLogin");
    onClose();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-[#14a9e8] text-white shadow-md shadow-blue-950/15"
        : "text-blue-50/90 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <>
      {/* Overlay Mobile */}
      {open && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/45 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] shrink-0 flex-col overflow-hidden bg-gradient-to-b from-[#0878bc] via-[#086fb0] to-[#075b99] text-white shadow-[12px_0_36px_rgba(4,58,105,0.2)] transition-transform duration-300 md:sticky md:top-0 md:h-screen md:w-[210px] md:translate-x-0 md:shadow-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >

        {/* Logo dan Identitas */}
        <div className="px-5 pb-5 pt-6">
          <div className="mb-5 flex items-center justify-between">
            <img
              src="/pelindo-logo.svg"
              alt="Pelindo"
              className="h-auto w-[145px] brightness-0 invert"
            />

            <button
              type="button"
              aria-label="Tutup menu"
              onClick={onClose}
              className="rounded-lg p-2 text-white/80 hover:bg-white/10 md:hidden"
            >
              <Icon name="close" />
            </button>
          </div>

          <h1 className="text-[27px] font-extrabold leading-tight tracking-tight">
            SIRHUMAS
          </h1>

          <p className="mt-1 text-sm leading-5 text-blue-100">
            Sistem Informasi
            <br />
            Humas Pelindo
          </p>
        </div>

        <div className="mx-5 border-t border-white/15" />

        {/* Menu Navigasi */}
        <nav
          aria-label="Navigasi utama"
          className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >

          {/* Dashboard */}
          <NavLink
            to="/dashboard"
            end
            className={linkClass}
            onClick={onClose}
          >
            <Icon name="home" className="h-[19px] w-[19px]" />
            <span>Dashboard</span>
          </NavLink>

          {/* Menu Data Berita dan Data Kegiatan */}
          {groups.map((group) => {
            const active =
              location.pathname.startsWith(group.basePath) ||
              (group.label === "Data Kegiatan" &&
                location.pathname.startsWith("/publikasi"));

            const isExpanded = expanded === group.label;

            return (
              <div key={group.label}>

                {/* Judul Dropdown */}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpanded(isExpanded ? "" : group.label)
                  }
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-blue-50/90 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon
                    name={group.icon}
                    className="h-[19px] w-[19px]"
                  />

                  <span className="flex-1">{group.label}</span>

                  <Icon
                    name="chevron"
                    className={`h-4 w-4 transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Submenu */}
                {isExpanded && (
                  <div className="ml-[38px] mt-1 space-y-0.5 border-l border-white/20 pl-3">

                    {group.links.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `block rounded-lg px-2.5 py-2 text-[13px] transition ${
                            isActive
                              ? "bg-white/15 font-bold text-white"
                              : "text-blue-100 hover:bg-white/10 hover:text-white"
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}

                  </div>
                )}

              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setIsExportOpen(true);
              onClose();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-blue-50/90 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="download" className="h-[19px] w-[19px]" />
            <span>Export Data</span>
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-blue-50/90 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="upload" className="h-[19px] w-[19px]" />
            <span>Import Data</span>
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportChange}
            className="hidden"
            aria-label="Pilih file JSON untuk diimpor"
          />

        </nav>

        {/* Footer dan Logout */}
        <div className="relative shrink-0 overflow-hidden px-5 pb-5 pt-3">

          <img
            src="/pelabuhan.png"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#034b85] via-[#075b99]/70 to-transparent" />

          <p className="relative text-[13px] font-medium leading-[1.45] text-white/95">
            Menghubungkan Informasi, Membangun Komunikasi
          </p>

          <button
            type="button"
            onClick={handleLogout}
            className="relative mt-4 flex w-full items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-left text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <Icon name="logout" className="h-4 w-4" />
            Logout
          </button>

        </div>

      </aside>

      {isExportOpen ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsExportOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="export-dialog-title"
            className="w-full max-w-[740px] rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="export-dialog-title" className="text-xl font-bold text-slate-800">
                  Export Data
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Pilih format dokumen untuk data berita, kegiatan, dan publikasi.
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog ekspor"
                onClick={() => setIsExportOpen(false)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-600">
                Format Dokumen
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { id: "pdf", label: "PDF", extension: ".pdf" },
                  { id: "docx", label: "Word", extension: ".docx" },
                ].map((format) => (
                  <button
                    key={format.id}
                    type="button"
                    aria-pressed={exportFormat === format.id}
                    onClick={() => setExportFormat(format.id)}
                    className={`flex min-h-[100px] flex-col items-center justify-center rounded-xl border bg-white transition ${
                      exportFormat === format.id
                        ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                        : "border-blue-200 hover:bg-blue-50/60"
                    }`}
                  >
                    {format.id === "pdf" ? (
                      <span className="mb-1 rounded bg-rose-500 px-1 py-0.5 text-[9px] font-bold text-white">
                        PDF
                      </span>
                    ) : (
                      <span className="mb-1 text-lg font-bold text-blue-600">W</span>
                    )}
                    <span className="text-sm font-semibold text-slate-800">
                      {format.label}
                    </span>
                    <span className="mt-1 text-xs text-slate-500">{format.extension}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <button
              type="button"
              onClick={handleExport}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b84c6] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#0875b2] focus:outline-none focus:ring-4 focus:ring-blue-200"
            >
              <Icon name="download" className="h-4 w-4" />
              Buat Dokumen Export
            </button>
          </section>
        </div>
      ) : null}
    </>
  );
}

export default Sidebar;
