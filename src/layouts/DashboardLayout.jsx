import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (localStorage.getItem("isLogin") !== "true") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#eaf5ff] text-slate-800 md:flex">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-w-0 flex-1">
        <Topbar key={location.pathname} onMenuClick={() => setSidebarOpen(true)} />
        <main className="min-h-[calc(100vh-76px)] overflow-x-hidden bg-[linear-gradient(135deg,#eef8ff_0%,#e4f2ff_55%,#f6fbff_100%)]">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-7 lg:py-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;