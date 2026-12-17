import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DashboardLayout from "./layouts/DashboardLayout";
import Berita from "./pages/berita/Berita";
import Kegiatan from "./pages/Kegiatan";
import Publikasi from "./pages/Publikasi";
import Rekap from "./pages/Rekap";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/berita" element={<Berita />} />
          <Route path="/berita/draft" element={<Berita />} />
          <Route path="/berita/draft/daftar" element={<Berita />} />
          <Route path="/berita/draft/edit/:id" element={<Berita />} />
          <Route path="/berita/tambah" element={<Berita />} />
          <Route path="/berita/detail/:id" element={<Berita />} />
          <Route path="/berita/edit/:id" element={<Berita />} />
          <Route path="/kegiatan" element={<Kegiatan />} />
          <Route path="/kegiatan/tambah" element={<Kegiatan />} />
          <Route path="/kegiatan/detail/:id" element={<Kegiatan />} />
          <Route path="/kegiatan/edit/:id" element={<Kegiatan />} />
          <Route path="/publikasi" element={<Publikasi />} />
          <Route path="/publikasi/tambah" element={<Publikasi />} />
          <Route path="/publikasi/detail/:id" element={<Publikasi />} />
          <Route path="/publikasi/edit/:id" element={<Publikasi />} />
          <Route path="/rekap" element={<Rekap />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;