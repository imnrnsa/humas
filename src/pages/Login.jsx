
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    if (username === "admin" && password === "admin123") {
      localStorage.setItem("isLogin", "true");
      navigate("/dashboard");
    } else {
      alert("Username atau password salah");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#edf6fb] p-3 sm:p-4">

      <div className="grid w-full max-w-[1300px] overflow-hidden rounded-[24px] border border-[#d5e7f1] bg-white shadow-[0_20px_60px_rgba(8,65,108,0.15)] lg:h-[min(760px,calc(100vh-32px))] lg:min-h-[620px] lg:grid-cols-[1.05fr_0.95fr]">

        {/* ================= BAGIAN KIRI ================= */}
        <section
          className="relative flex min-h-[430px] flex-col overflow-hidden bg-[#087bb9] bg-cover bg-center p-7 text-white sm:p-9 lg:min-h-0 lg:p-10"
          style={{
            backgroundImage: `
              linear-gradient(
                180deg,
                rgba(0, 65, 130, 0.82),
                rgba(0, 144, 211, 0.48)
              ),
              url('/pelabuhan-pelindo.png')
            `,
            backgroundSize: "cover",
            backgroundPosition: "center bottom",
          }}
        >

          {/* Dekorasi Background */}
          <div className="absolute -right-20 top-12 h-64 w-64 rotate-45 border border-white/20" />
          <div className="absolute -right-8 top-24 h-48 w-48 rotate-45 border border-white/20" />

          {/* Label Portal */}
          <div className="relative z-10 flex items-center gap-3 rounded-full border border-white/40 bg-white/10 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.2em]">
            <span className="h-2 w-2 rounded-full bg-white" />
            Portal Humas
          </div>

          {/* Identitas SIRHUMAS */}
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center pb-8 text-center">

            <h1 className="text-5xl font-black leading-none tracking-[0.04em] sm:text-6xl lg:text-7xl">
              SIRHUMAS
            </h1>

            <div className="mt-3 h-1 w-20 rounded-full bg-white" />

            <h2 className="mt-4 text-lg font-bold sm:text-xl lg:text-2xl">
              Sistem Informasi Humas Pelindo
            </h2>

            <p className="mt-5 max-w-md text-base font-semibold italic leading-relaxed text-white sm:text-lg">
              Pengelolaan Berita, Kegiatan, dan Dokumentasi Secara Terintegrasi
            </p>

          </div>

          {/* Gradasi Bawah */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0067a9]/40 to-transparent" />

        </section>


        {/* ================= BAGIAN KANAN ================= */}
        <section className="flex flex-col justify-center bg-white px-7 py-8 sm:px-10 lg:px-12 xl:px-14">

          {/* Logo Pelindo */}
          <div className="mb-8 flex items-center justify-between gap-4">

            <img
              src="/pelindo-logo.svg"
              alt="Pelindo"
              className="h-auto w-40 sm:w-48"
            />

            <span className="rounded-full border border-[#d7eaf4] bg-[#f3f9fc] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0874b5]">
              Humas
            </span>

          </div>


          {/* Judul Login */}
          <div className="mb-7">

            <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#1689c2]">
              Masuk
            </p>

            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-[#123f68] sm:text-3xl">
              Selamat Datang di SIRHUMAS
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#6684a0]">
              Silakan masuk untuk mengelola berita, kegiatan, dan dokumentasi Humas Pelindo.
            </p>

          </div>


          {/* Form Login */}
          <form onSubmit={handleLogin} className="space-y-5">

            {/* Username */}
            <div>

              <label
                htmlFor="username"
                className="mb-2 block text-sm font-semibold text-[#23475f]"
              >
                Username
              </label>

              <div className="relative">

                <svg
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7893aa]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 12a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm0 2c-4.1 0-7.5 2.1-7.5 4.75V21h15v-2.25C19.5 16.1 16.1 14 12 14Z" />
                </svg>

                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full rounded-xl border border-[#c9dfeb] bg-[#fbfdfe] py-3.5 pl-12 pr-4 text-sm text-[#16364c] outline-none transition placeholder:text-[#8aa2b1] focus:border-[#1689c2] focus:bg-white focus:ring-4 focus:ring-[#1689c2]/15"
                />

              </div>

            </div>


            {/* Password */}
            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#23475f]"
              >
                Password
              </label>

              <div className="relative">

                <svg
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7893aa]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2ZM9 6a3 3 0 0 1 6 0v2H9V6Zm3 11.75a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" />
                </svg>

                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full rounded-xl border border-[#c9dfeb] bg-[#fbfdfe] py-3.5 pl-12 pr-4 text-sm text-[#16364c] outline-none transition placeholder:text-[#8aa2b1] focus:border-[#1689c2] focus:bg-white focus:ring-4 focus:ring-[#1689c2]/15"
                />

              </div>

            </div>


            {/* Tombol Login */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#0874b5] to-[#12a7d6] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0874b5]/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-[#1689c2]/25"
            >

              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 5h6v14h-6M10 8l4 4-4 4m4-4H3"
                />
              </svg>

              Login

            </button>

          </form>


          {/* Demo Akun */}
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#d7eaf4] bg-[#f3f9fc] px-4 py-3 text-sm text-[#6684a0]">

            <svg
              className="h-5 w-5 shrink-0 text-[#1689c2]"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.7 0-6 1.35-6 3v2h12v-2c0-1.65-3.3-3-6-3Zm8.1.1c1.2.9 1.9 1.9 1.9 2.9v2h4v-2c0-1.4-3-2.6-5.9-2.9Z" />
            </svg>

            <span>
              Demo akses:
              <span className="ml-1 font-bold text-[#12344c]">
                admin / admin123
              </span>
            </span>

          </div>

        </section>

      </div>

    </div>
  );
}

export default Login;
