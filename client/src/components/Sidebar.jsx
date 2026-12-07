import {
  UserRound,
  StickyNote,
  LogOutIcon,
  LucideLayoutDashboard,
} from "lucide-react";
import logo from "../assets/screen.png";
import { useAuthStore } from "../store/useAuthStore";
import { NavLink, useNavigate } from "react-router-dom";

const Sidebar = ({isSidebarOpen, setIsSidebarOpen}) => {

  const navigate = useNavigate();
  const { logout, isLoggingOut } = useAuthStore();

  const handleLogout = async (e) => {
    try {
      e.preventDefault();
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout Failed: ", error);
    }
  };

  const navItems = [
    {
      name: "Dashboard",
      path: "/task/dashboard",
      icon: LucideLayoutDashboard,
    },
    {
      name: "Catalog",
      path: "/task/catalog",
      icon: StickyNote,
    },
    {
      name: "User",
      path: "/task/user",
      icon: UserRound,
    },
  ];

  return (
    <div className="flex flex-col justify-between h-full border-r border-slate-300 rounded:lg p-4">

      {/* Top Section: Brand + Links */}
      <div className="space-y-12">
        {/* Brand / Logo */}

        <div className="flex items-center gap-3 px-2">
          <img src={logo} alt="logo" className="w-8 h-8 object-contain" />
          <h2 className="text-xl font-bold tracking-tight text-slate-800">
            TaskFlow
          </h2>
        </div>

        {/* Navigation Items */}

        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={()=>setIsSidebarOpen(!isSidebarOpen)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                    isActive
                      ? "bg-purple-200 text-black shadow-sm shadow-indigo-200"
                      : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section: Logout */}
      <div className="pt-4">
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          type="button"
          className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl font-medium text-sm text-red-600 hover:bg-red-50/70 transition-colors cursor-pointer"
        >
          <LogOutIcon className="w-5 h-5 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
