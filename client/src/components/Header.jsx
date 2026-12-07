import { useAuthStore } from "../store/useAuthStore";

const Header = () => {
  const { authUser } = useAuthStore();
  const userInitial = authUser?.fullName?.charAt(0)?.toUpperCase() || "T";  

  return (
    <header className="sticky top-0 w-auto z-10 md:border md:border-slate-400 rounded-lg">
      <div className="mx-auto flex items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-xl font-semibold text-slate-900"> Workspace</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">
              Welcome
            </p>
            <p className="text-sm font-medium text-slate-800">
              {authUser?.fullName || "Guest"}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full shadow-md bg-purple-300">
            {authUser?.avatar ? (
              <img
                src={authUser.avatar}
                alt={`${authUser.fullName || "User"} avatar`}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-lg font-semibold text-slate-700 shadow-2xl">
                {userInitial}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
