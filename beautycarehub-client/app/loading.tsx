import Logo from "@/components/Logo";


export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="flex flex-col items-center gap-4">
        {/* ✅ Logo Spinner */}
        <div className="relative">
          {/* Logo Box */}
          <div className="h-16 w-16 rounded-2xl bg-white border flex items-center justify-center">
            <div className="scale-90">
              <Logo />
            </div>
          </div>

          {/* Spinning Ring */}
          <div className="absolute -inset-2 rounded-2xl border-4 border-red-200 border-t-red-600 animate-spin" />
        </div>

        {/* Text */}
        <p className="text-gray-700 font-semibold text-lg">
          Loading Beauty Care Hub BD...
        </p>
        <p className="text-sm text-gray-500 text-center max-w-sm">
          Please wait while we prepare something special for you 🎁
        </p>
      </div>
    </div>
  );
}
