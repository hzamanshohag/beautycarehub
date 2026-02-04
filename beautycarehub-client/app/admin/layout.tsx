"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  AppWindow,
  MessageSquare,
  CheckSquare,
  Package,
  ShoppingCart,
  Star,
  Menu,
  LogOut,
  Home,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

import { useUser } from "@/modules/context/UserContext";
import { logout } from "@/modules/AuthService";
import { protectedRoutes } from "@/modules/contants";
import Logo from "@/components/Logo";

// ✅ Better icons
const sidebarLinks = [
  { label: "Home", href: "/", icon: Home },
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Hero", href: "/admin/hero", icon: CheckSquare },
  { label: "Categories", href: "/admin/categories", icon: AppWindow },
  {
    label: "Trending Offers",
    href: "/admin/trending-offers",
    icon: MessageSquare,
  },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
];

function SidebarContent({
  pathname,
  onClickLink,
  onLogout,
}: {
  pathname: string;
  onClickLink?: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="h-screen flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5">
        <Link
          href="/"
          className="flex items-center gap-2 font-extrabold text-lg tracking-wide"
        >
          <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center border">
            <Logo />
          </div>
        </Link>

        <div className="leading-tight">
          <p className="text-red-600 leading-none text-sm font-semibold">
            Beauty Care Hub BD
          </p>
          <p className="text-xs text-muted-foreground">Admin Dashboard</p>
        </div>
      </div>

      <Separator />

      {/* Links */}
      <div className="px-4 py-4 flex-1 overflow-y-auto">
        <p className="text-xs font-semibold text-muted-foreground mb-3">
          GENERAL
        </p>

        <nav className="space-y-1">
          {sidebarLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClickLink}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition",
                  active
                    ? "bg-muted text-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout */}
      <div className="px-4 py-4 border-t">
        <Button
          onClick={onLogout}
          className="w-full rounded-xl bg-red-600 hover:bg-red-700"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setIsLoading, refetchUser } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogOut = () => {
    logout();
    setIsLoading(true);
    refetchUser();
    router.refresh();

    if (protectedRoutes.some((route) => pathname.match(route))) {
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="flex">
        {/* ✅ Desktop Sidebar */}
        <aside className="hidden lg:flex w-[270px] flex-col border-r bg-background h-screen sticky top-0">
          <SidebarContent pathname={pathname} onLogout={handleLogOut} />
        </aside>

        {/* Main Area */}
        <div className="flex-1 min-w-0">
          {/* ✅ Mobile Topbar */}
          <div className="lg:hidden sticky top-0 z-50 bg-white border-b">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2">
                <Link
                  href="/"
                  className="flex items-center gap-2 font-extrabold text-lg tracking-wide"
                >
                  <div className="h-9 w-9 bg-white flex items-center justify-center">
                    <Logo />
                  </div>
                </Link>
                <div className="leading-tight">
                  <p className="text-red-600 leading-none text-sm font-semibold">
                    Beauty Care Hub BD
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Admin Dashboard
                  </p>
                </div>
              </div>

              {/* ✅ Mobile Menu Drawer */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>

                <SheetContent side="left" className="p-0 w-[280px]">
                  <SidebarContent
                    pathname={pathname}
                    onLogout={handleLogOut}
                    onClickLink={() => {}}
                  />
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* ✅ Page Content */}
          <div className="p-4 md:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
