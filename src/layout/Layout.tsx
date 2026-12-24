import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/navs/Sidebar";
import TopNav from "../components/navs/TopNav";

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="h-screen bg-primary/2 md:flex gap-6 p-4">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <div className="min-w-0 flex-1 space-y-6 h-full overflow-x-hidden no-scrollbar">
        <header className="sticky top-0 z-20 bg-white border border-primary/5 drop-shadow-sm rounded-2xl px-4 lg:px-8 mx-1">
          <TopNav onMenuClick={() => setIsSidebarOpen(true)} />
        </header>
        <main className="">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
