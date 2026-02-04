"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  User,
  LogOut,
  Sparkles,
} from "lucide-react";
import { logout } from "@/modules/AuthService";
import { useUser } from "@/modules/context/UserContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
    const router = useRouter();
    const {setIsLoading, refetchUser } = useUser();

  const links = [
    { label: "Overview", href: "/user/dashboard", icon: LayoutDashboard },
    { label: "Orders", href: "/user/dashboard/orders", icon: ShoppingBag },
    { label: "Profile", href: "/user/dashboard/profile", icon: User },
  ];
  
    const handleLogOut = () => {
      logout();
      setIsLoading(true);
      refetchUser();
      router.push("/");
      router.refresh();
      // if (protectedRoutes.some((route) => pathname.match(route))) {
      //   router.push("/");
      // }
    };

  return (
    <section className="min-h-screen relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-20 left-10 sm:left-20 w-64 sm:w-96 h-64 sm:h-96 bg-red-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 sm:right-20 w-64 sm:w-96 h-64 sm:h-96 bg-pink-500 rounded-full blur-3xl"></div>
      </div>

      <div className="w-[94%] sm:w-[90%] mx-auto px-2 sm:px-4 py-4 sm:py-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* ✅ Responsive Sidebar */}
          <aside className="lg:col-span-1">
            <div className="relative">
              {/* Shadow layer */}
              <div className="absolute inset-0 bg-gradient-to-br from-red-600/20 to-pink-600/20 rounded-3xl transform translate-y-3 blur-xl pointer-events-none"></div>

              {/* Main sidebar */}
              <div className="relative z-10 bg-white/80 overflow-hidden backdrop-blur-md border border-white/50 rounded-3xl shadow-2xl p-4 sm:p-6 transition-all duration-500">
                {/* Header */}
                <div className="flex items-center gap-2 mb-4 sm:mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-gray-900 to-red-600 bg-clip-text text-transparent">
                    Dashboard
                  </h2>
                </div>

                {/* ✅ Responsive Menu (Mobile: Flex Column | Tablet: Flex Row | Desktop: Column) */}
                <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
                  {links.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`group relative flex items-center justify-center sm:justify-start lg:justify-start gap-2 px-3 sm:px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 flex-1 sm:flex-none lg:flex-none lg:w-full
        ${
          active
            ? "bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg"
            : "bg-gray-50/80 text-gray-800 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 hover:text-red-600 hover:shadow-md"
        }`}
                      >
                        <Icon
                          className={`h-5 w-5 flex-shrink-0 ${
                            active ? "text-white" : "text-red-600"
                          }`}
                        />
                        <span className="text-xs sm:text-sm whitespace-nowrap">
                          {item.label}
                        </span>

                        {/* Shine effect */}
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                      </Link>
                    );
                  })}
                </div>

                {/* ✅ Logout Button */}
                <div className="mt-6 sm:mt-8">
                  <button
                    className="w-full flex items-center justify-center gap-2 rounded-full bg-white border-2 border-gray-200 py-3 text-sm font-semibold text-gray-700 hover:border-red-300 hover:text-red-600 hover:shadow-lg transition-all duration-300 cursor-pointer"
                    onClick={handleLogOut}
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* ✅ Main Content */}
          <main className="lg:col-span-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-purple-600/10 rounded-3xl transform translate-y-3 blur-xl pointer-events-none"></div>

              <div className="relative bg-white/80 backdrop-blur-md border border-white/50 rounded-3xl shadow-2xl p-4 sm:p-6 min-h-[500px] sm:min-h-[600px]">
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </section>
  );
}
