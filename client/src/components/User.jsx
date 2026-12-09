import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/useAuthStore";
import {
  User as UserIcon,
  Mail,
  ShieldCheck,
  Calendar,
  Quote,
  Lock,
  Database,
  CameraIcon,
  Loader2,
} from "lucide-react";

const MAX_AVATAR_SIZE_BYTES = 3 * 1024 * 1024; // 3MB (stays under 5MB server JSON limit after base64 encoding)

const User = () => {
  const { authUser, updateProfile } = useAuthStore();
  const [selectedImg, setSelectedImg] = useState(null);
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  const userInitial = authUser?.fullName?.charAt(0)?.toUpperCase() || "U";

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      toast.error("Image size must be less than 3MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      setIsUpdatingAvatar(true);

      try {
        const success = await updateProfile({ avatar: base64Image });
        if (!success) {
          setSelectedImg(null);
        }
      } finally {
        setIsUpdatingAvatar(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };
    reader.onerror = () => {
      toast.error("Failed to read the selected image.");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };
    reader.readAsDataURL(file);
  };

  const formatMongoDateUTC = (timestamp) => {
    if (!timestamp) return "N/A";

    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "N/A";

    const formatted = new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date);

    return formatted.replace(",", "").replace("pm", "PM").replace("am", "AM");
  };

  const formattedDate = formatMongoDateUTC(authUser?.createdAt);

  return (
    <div className="min-h-screen p-4 sm:p-8 flex items-center justify-center">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT COLUMN: Profile Card */}
        <div className="md:col-span-5 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-400 flex flex-col justify-between">
          <div>
            {/* Avatar Hero */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="relative flex justify-center items-center w-24 h-24 rounded-full shadow-md overflow-hidden bg-purple-500 ring-4 ring-white">
                  {selectedImg || authUser?.avatar ? (
                    <img
                      src={selectedImg || authUser.avatar}
                      alt={`${authUser?.fullName || "User"} avatar`}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-white select-none">
                      {userInitial}
                    </span>
                  )}

                  {isUpdatingAvatar && (
                    <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    </div>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUpdatingAvatar}
                  className="hidden"
                  aria-label="Upload avatar image"
                />

                {/* Camera Button positioned cleanly outside overflow-hidden */}
                <button
                  type="button"
                  aria-label="Update avatar"
                  disabled={isUpdatingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2 rounded-full bg-white text-slate-700 hover:text-purple-600 shadow-md border border-slate-200 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isUpdatingAvatar ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CameraIcon className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Profile Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800">My Profile</h2>
                <p className="text-xs text-slate-400 mt-0.5">Account Details</p>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-medium tracking-wide uppercase text-slate-400 block">
                  Joined
                </span>
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 justify-end mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {formattedDate}
                </span>
              </div>
            </div>
          </div>

          {/* User Information Fields */}
          <div className="mt-6 space-y-5">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">
                Full Name
              </label>
              <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <UserIcon className="w-4 h-4 text-slate-400 shrink-0" />
                <p className="text-sm font-semibold text-slate-700 truncate">
                  {authUser?.fullName || "Not provided"}
                </p>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">
                Email Address
              </label>
              <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-slate-100 min-w-0">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <p className="text-sm font-semibold text-slate-700 truncate">
                  {authUser?.email || "Not provided"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Quote & Security Cards */}
        <div className="md:col-span-7 flex flex-col justify-between gap-6">
          
          {/* Quote Card */}
          <div className="backdrop-blur-md rounded-3xl p-6 sm:p-7 shadow-sm border border-slate-400 relative overflow-hidden">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-amber-50 text-amber-500 shrink-0">
                <Quote className="w-6 h-6 rotate-180" />
              </div>
              <div>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed italic font-medium">
                  “A dream written down with a date becomes a goal. A goal
                  broken down into steps becomes a plan. A plan backed by action
                  makes your dreams come true.”
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-0.5 w-6 bg-slate-500 rounded-full" />
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Greg S. Reid
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Security Card */}
          <div className="backdrop-blur-md rounded-3xl p-6 sm:p-7 shadow-sm border border-slate-400 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-800">
                    Account Security
                  </h3>
                  <p className="text-xs text-slate-400">
                    Status of active protection layers
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600 shrink-0">
                3/3 Active
              </span>
            </div>

            {/* Security Items List with pills */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100 shrink-0" />
                  <div className="flex items-center gap-2 text-slate-700 text-sm font-medium">
                    <Database className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Data Encryption</span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  Active
                </span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100 shrink-0" />
                  <div className="flex items-center gap-2 text-slate-700 text-sm font-medium">
                    <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>No 3rd Party Access</span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  Protected
                </span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100 shrink-0" />
                  <div className="flex items-center gap-2 text-slate-700 text-sm font-medium">
                    <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Password Hash (Bcrypt)</span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  Secured
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default User;