import React, { useState } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";

const TaskPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full relative overflow-x-hidden md:border-r md:border-slate-400">

      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 md:hidden"
        />
      )}

      {/* Sidebar: Takes fixed width on desktop, slides over on mobile */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white/10 md:bg-transparent backdrop-blur-md transition-transform duration-700 ease-in-out md:static md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Mobile Close Button */}
        <div className="flex justify-end p-3 md:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <Sidebar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />
      </aside>

      {/* Right Column: Header + Main content adjust width dynamically */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header Container */}
        <header className="sticky top-0 z-20 w-full flex items-center backdrop-blur-md px-4 md:px-6 py-3">
          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="mr-3 p-1.5 text-slate-700 hover:bg-black/5 rounded-lg md:hidden cursor-pointer"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex-1 min-w-0">
            <Header />
          </div>
        </header>

        {/* Dynamic Nested Page Content */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TaskPage;