"use client";
import useAuth from "@/utils/useAuth";

function LogoutPage() {
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/account/signin", redirect: true });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <div className="bg-[#13131a] border border-white/10 rounded-2xl p-8 w-full max-w-sm text-center">
        <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-7 h-7 text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Đăng xuất?</h1>
        <p className="text-gray-400 text-sm mb-6">
          Bạn có chắc chắn muốn đăng xuất khỏi VideoAI Studio?
        </p>
        <div className="flex gap-3">
          <a
            href="/"
            className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition-colors text-sm font-medium"
          >
            Hủy
          </a>
          <button
            onClick={handleSignOut}
            className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white transition-colors text-sm font-medium"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  );
}

export default LogoutPage;
