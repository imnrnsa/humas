
import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import Icon from "./Icon";

const groups = [
  {
    label: "Data Berita",
    icon: "news",
    basePath: "/berita",
    links: [
      { to: "/berita", label: "Semua Berita", end: true },
      { to: "/berita/tambah", label: "Tambah Berita" },
      { to: "/berita/draft", label: "Draft Berita" },
    ],
  },
  {
    label: "Data Kegiatan",
    icon: "calendar",
    basePath: "/kegiatan",
    links: [
      { to: "/kegiatan", label: "Semua Kegiatan", end: true },
      { to: "/kegiatan/tambah", label: "Tambah Kegiatan" },
    ],
  },
];

function Sidebar({ open, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();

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

    return "";
  });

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
            <div className="flex h-[52px] w-[158px] shrink-0 items-center justify-center rounded-xl border border-white/70 bg-gradient-to-br from-white to-sky-50 px-3 shadow-[0_4px_14px_rgba(4,58,105,0.16)]">
              <img src="/pelindo-logo.svg" alt="Pelindo" className="h-auto w-full" />
            </div>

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

    </>
  );
}

export default Sidebar;
