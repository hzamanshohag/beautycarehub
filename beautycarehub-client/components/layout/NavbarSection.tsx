"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Heart,
  Search,
  ShoppingCart,
  Menu,
  User,
  LayoutDashboard,
} from "lucide-react";

import { useUser } from "@/modules/context/UserContext";
import { logout } from "@/modules/AuthService";
import { protectedRoutes } from "@/modules/contants";

import { getAllCategories } from "@/modules/services/category/category.service";
import Logo from "../Logo";

type CategoryType = {
  _id: string;
  name: string;
  slug?: string;
};

const makeSlug = (name: string) =>
  name
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { userInfo, setIsLoading, refetchUser } = useUser();

  const userName = userInfo?.name;
  const userEmail = userInfo?.email;
  const userImage = userInfo?.photoUrl;
  const isLoggedIn = !!userInfo?.email;
  const userRole = userInfo?.role;

  // ✅ categories state
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [catLoading, setCatLoading] = useState(false);

  // ✅ Fetch Categories and Save into State
  const fetchCategories = async () => {
    try {
      setCatLoading(true);

      const res = await getAllCategories();

      // ✅ supports different shapes (like your products page style)
      const list = res?.data?.data || res?.data || [];

      setCategories(Array.isArray(list) ? list : []);
    } catch (err) {
      console.log("❌ failed to fetch categories");
    } finally {
      setCatLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // ✅ navItems dynamic (max 5 categories)
  const navItems = useMemo(() => {
    // const dynamic = categories.slice(0, 5).map((cat) => ({
    //   label: cat.name,
    //   href: `/products?category=${cat._id}`,
    // }));
    const dynamic = categories.slice(0, 5).map((cat) => ({
      label: cat.name,
      href: `/products?category=${encodeURIComponent(cat.name)}`,
    }));

    return [{ label: "Home", href: "/" }, ...dynamic];
  }, [categories]);

  const handleSearch = (e: any) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    router.push(`/products?search=${encodeURIComponent(query)}`);
    setIsMobileMenuOpen(false);
  };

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
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur border-b border-gray-200">
      {/* Debug */}
      {/* {isLoggedIn ? (
        <div className="container mx-auto px-4 pt-2 text-xs">
          <p className="text-green-600">✅ Name: {userName}</p>
          <p className="text-green-600">✅ Email: {userEmail}</p>
          <p className="text-green-600">✅ Role: {userRole}</p>
        </div>
      ) : (
        <div className="container mx-auto px-4 pt-2 text-xs">
          <p className="text-red-600">❌ Not Logged In</p>
        </div>
      )} */}

      {/* Top Main Bar */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 font-extrabold text-2xl tracking-wide"
          >
            <Logo />
            <span className="text-red-600">Beauty Care Hub BD</span>
          </Link>

          {/* Search Desktop (Tablet Bigger) */}
          <div className="hidden md:flex flex-1 w-full max-w-2xl lg:max-w-3xl">
            <form
              onSubmit={handleSearch}
              className="flex w-full items-center gap-2"
            >
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ..."
                  className="pl-10 h-11 rounded-full border-gray-300 focus-visible:ring-red-500 focus-visible:border-red-500 w-full"
                />
              </div>

              <Button
                type="submit"
                className="h-11 rounded-full bg-red-600 hover:bg-red-700 shrink-0"
              >
                Search
              </Button>
            </form>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            {userRole && (
              <Link href="/user/cart">
                <Button
                  variant="ghost"
                  className="rounded-full relative hover:bg-red-50 hover:text-red-600"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Cart
                </Button>
              </Link>
            )}

            {/* ✅ Show user dropdown if logged in */}
            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-10 w-10 rounded-full p-0 hover:bg-red-50"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={userImage || ""}
                        alt={userName || "User"}
                      />
                      <AvatarFallback>
                        {userName?.slice(0, 2)?.toUpperCase() || "US"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  sideOffset={10}
                  className="w-64"
                >
                  <DropdownMenuItem asChild>
                    <Link
                      href={`/${(userRole || "user").toLowerCase()}/dashboard`}
                      className="flex items-center gap-2 w-full"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={handleLogOut}
                    className="text-red-600 focus:text-red-600 cursor-pointer"
                  >
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/signin">
                <Button
                  variant="ghost"
                  className="rounded-full hover:bg-red-50 hover:text-red-600"
                >
                  <User className="h-4 w-4 mr-2" />
                  Login
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-xl">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>

              <SheetContent side="right" className="w-80 bg-white">
                <SheetHeader>
                  <SheetTitle>
                    <Link
                      href="/"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-2 font-extrabold text-lg tracking-wide"
                    >
                      <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center border">
                        <Logo />
                      </div>

                      <span className="text-red-600 leading-none">
                        Beauty Care Hub BD
                      </span>
                    </Link>
                  </SheetTitle>
                </SheetHeader>

                {/* Mobile Search */}
                <div className="mt-6">
                  <form onSubmit={handleSearch} className="flex gap-2">
                    <div className="relative w-full">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search..."
                        className="pl-10 h-11 rounded-full border-gray-300 focus-visible:ring-red-500 focus-visible:border-red-500"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="h-11 rounded-full bg-red-600 hover:bg-red-700"
                    >
                      Go
                    </Button>
                  </form>
                </div>

                {/* Mobile Nav Links */}
                <div className="mt-8 space-y-2">
                  {catLoading ? (
                    <p className="text-sm text-gray-500 px-2">Loading...</p>
                  ) : (
                    navItems.map((item) => {
                      const active = pathname === item.href;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center justify-between rounded-xl px-4 py-3 transition
                            ${
                              active
                                ? "bg-red-600 text-white"
                                : "bg-gray-50 hover:bg-red-50 hover:text-red-600 text-gray-800"
                            }`}
                        >
                          <span className="font-medium">{item.label}</span>
                          <span
                            className={`h-2 w-2 rounded-full ${
                              active ? "bg-white" : "bg-red-300"
                            }`}
                          />
                        </Link>
                      );
                    })
                  )}
                </div>

                {/* Mobile Actions */}
                <div className="mt-8 space-y-3 border-t pt-6">
                  {!isLoggedIn ? (
                    <Link
                      href="/signin"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Button className="w-full rounded-full bg-red-600 hover:bg-red-700">
                        <User className="h-4 w-4 mr-2" />
                        Sign In
                      </Button>
                    </Link>
                  ) : (
                    <>
                      {/* ✅ Cart Button */}
                      {/* href={`/${(userRole || "user").toLowerCase()}/cart`} */}

                      {userRole && (
                        <Link
                          href="/user/cart"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <Button
                            variant="outline"
                            className="w-full rounded-full border-gray-300 hover:bg-red-50 hover:text-red-600"
                          >
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            Cart
                          </Button>
                        </Link>
                      )}
                      {/* ✅ Dashboard Button */}
                      <Link
                        href={`/${(
                          userRole || "user"
                        ).toLowerCase()}/dashboard`}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <Button
                          variant="outline"
                          className="w-full rounded-full border-gray-300 hover:bg-red-50 hover:text-red-600 my-3"
                        >
                          <LayoutDashboard className="h-4 w-4 mr-2" />
                          Dashboard
                        </Button>
                      </Link>
                      {/* ✅ Logout Button */}
                      <Button
                        onClick={() => {
                          handleLogOut();
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full rounded-full bg-red-600 hover:bg-red-700"
                      >
                        Logout
                      </Button>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Secondary Navigation - Desktop */}
      <nav className="hidden md:block border-t border-gray-100 bg-white">
        <div className="container mx-auto px-4 flex items-center justify-center">
          <div className="flex gap-2 py-3 overflow-x-auto scrollbar-hide">
            {catLoading ? (
              <p className="text-sm text-gray-500">Loading...</p>
            ) : (
              navItems.map((item) => {
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition
                      ${
                        active
                          ? "bg-red-600 text-white"
                          : "bg-gray-50 hover:bg-red-50 hover:text-red-600 text-gray-800"
                      }`}
                  >
                    {item.label}
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
