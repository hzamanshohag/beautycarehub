"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

import { Search, Package, Users, ShoppingBag, DollarSign } from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { getAllOrdersAdmin } from "@/modules/services/orders/orders.service";
import { getAllProductsAdmin } from "@/modules/services/product/product.service";
import { getAllCategories } from "@/modules/services/category/category.service";
import { getAllUsers } from "@/modules/services/user/user.service";

// ------------------------
// Helpers
// ------------------------
const monthsShort = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const formatMoney = (n: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
  }).format(n);

const getMonthIndex = (date: string) => new Date(date).getMonth();

function AvatarText(name: string) {
  const parts = (name || "").split(" ");
  const first = parts[0]?.[0] || "U";
  const last = parts[1]?.[0] || "X";
  return `${first}${last}`.toUpperCase();
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  const [searchText, setSearchText] = useState("");

  // ------------------------
  // Fetch All Dashboard Data
  // ------------------------
  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const [ordersRes, productsRes, categoriesRes, usersRes] =
        await Promise.all([
          getAllOrdersAdmin(),
          getAllProductsAdmin(),
          getAllCategories(),
          getAllUsers(),
        ]);

      // ✅ Orders API: { status:true, data:[...] }
      const orderList = ordersRes?.data || [];

      // ✅ Products API: { status:true, data:{ data:[...] } } OR {data:[...]}
      const productList = productsRes?.data?.data || productsRes?.data || [];

      // ✅ Categories API
      const categoryList =
        categoriesRes?.data?.data || categoriesRes?.data || [];

      // ✅ Users API: { status:true, data:{ meta, data:[...] } }
      const userList = usersRes?.data?.data || [];

      setOrders(Array.isArray(orderList) ? orderList : []);
      setProducts(Array.isArray(productList) ? productList : []);
      setCategories(Array.isArray(categoryList) ? categoryList : []);
      setUsers(Array.isArray(userList) ? userList : []);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load dashboard ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // ------------------------
  // ✅ PAID Orders Only
  // ------------------------
  const paidOrders = useMemo(() => {
    return orders.filter((o) => o?.paymentStatus === "paid");
  }, [orders]);

  // ------------------------
  // ✅ Stats
  // ------------------------
  const totalRevenue = useMemo(() => {
    return paidOrders.reduce((sum, o) => sum + Number(o?.totalAmount || 0), 0);
  }, [paidOrders]);

  const totalOrders = orders.length;
  const totalPaidOrders = paidOrders.length;
  const totalUsers = users.length;
  const totalProducts = products.length;

  // ------------------------
  // ✅ Overview Chart (Monthly Revenue from PAID only)
  // ------------------------
  const chartData = useMemo(() => {
    const monthly = Array.from({ length: 12 }).map((_, idx) => ({
      month: monthsShort[idx],
      value: 0,
    }));

    paidOrders.forEach((o) => {
      const m = getMonthIndex(o?.createdAt);
      monthly[m].value += Number(o?.totalAmount || 0);
    });

    return monthly;
  }, [paidOrders]);

  // ------------------------
  // Recent Orders
  // ------------------------
  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .slice(0, 6);
  }, [orders]);

  // ------------------------
  // Search Orders (OrderId/User)
  // ------------------------
  const filteredRecentOrders = useMemo(() => {
    if (!searchText.trim()) return recentOrders;

    const q = searchText.toLowerCase();

    return recentOrders.filter((o) => {
      const id = o?._id?.toLowerCase() || "";
      const uname = o?.user?.name?.toLowerCase() || "";
      const uemail = o?.user?.email?.toLowerCase() || "";

      return id.includes(q) || uname.includes(q) || uemail.includes(q);
    });
  }, [recentOrders, searchText]);

  // ------------------------
  // Top Categories (based on product count)
  // ------------------------
  const topCategories = useMemo(() => {
    const map = new Map<string, number>();

    products.forEach((p) => {
      const cname = p?.category?.name || "Unknown";
      map.set(cname, (map.get(cname) || 0) + 1);
    });

    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [products]);

  // ------------------------
  // Top Products (highest price)
  // ------------------------
  const topProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => Number(b.price || 0) - Number(a.price || 0))
      .slice(0, 5);
  }, [products]);

  return (
    <div className="min-h-screen p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Overview of your store performance
          </p>
        </div>

        <Button
          onClick={fetchDashboard}
          className="bg-red-600 hover:bg-red-700 w-full md:w-auto"
        >
          Refresh Data
        </Button>
      </div>

      <Tabs defaultValue="overview">
        <TabsContent value="overview" className="space-y-6">
          {/* Top Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="rounded-2xl">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm text-muted-foreground">
                  Total Revenue (Paid)
                </CardTitle>
                <DollarSign className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatMoney(totalRevenue)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  from {totalPaidOrders} paid orders ✅
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm text-muted-foreground">
                  Total Orders
                </CardTitle>
                <ShoppingBag className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalOrders}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  all time orders placed
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm text-muted-foreground">
                  Total Users
                </CardTitle>
                <Users className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalUsers}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  registered accounts
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm text-muted-foreground">
                  Total Products
                </CardTitle>
                <Package className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalProducts}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  items available in store
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Chart + Recent Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Chart */}
            <Card className="rounded-2xl lg:col-span-2">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle>Overview (Monthly Paid Revenue)</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Total revenue grouped by months (paid orders only ✅)
                  </p>
                </div>
              </CardHeader>

              <CardContent className="h-[360px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="month" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Recent Orders */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>

                <div className="relative mt-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search orders..."
                    className="pl-9"
                  />
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {loading ? (
                  <p className="text-sm text-muted-foreground">Loading...</p>
                ) : filteredRecentOrders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No recent orders found ❌
                  </p>
                ) : (
                  filteredRecentOrders.map((o) => (
                    <div
                      key={o._id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-semibold">
                          {AvatarText(o?.user?.name || "User")}
                        </div>

                        <div className="leading-tight">
                          <p className="text-sm font-semibold">
                            {o?.user?.name || "N/A"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {o?.paymentStatus} • {o?.orderStatus}
                          </p>
                        </div>
                      </div>

                      <p className="text-sm font-semibold">
                        {formatMoney(Number(o?.totalAmount || 0))}
                      </p>
                    </div>
                  ))
                )}

                <Separator />

                <div className="text-xs text-muted-foreground">
                  Showing last {filteredRecentOrders.length} orders
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Category + Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Top Categories */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Top Categories</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Based on products count
                </p>
              </CardHeader>

              <CardContent className="space-y-3">
                {topCategories.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No data</p>
                ) : (
                  topCategories.map((c, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between border rounded-lg px-3 py-3"
                    >
                      <p className="font-medium text-sm">{c.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {c.count} products
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Top Products */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Top Products</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Highest priced products
                </p>
              </CardHeader>

              <CardContent className="space-y-3">
                {topProducts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No data</p>
                ) : (
                  topProducts.map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between border rounded-lg px-3 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={p?.images?.[0]}
                          alt={p?.name}
                          className="w-10 h-10 rounded-md object-cover border"
                        />
                        <div>
                          <p className="font-medium text-sm">{p?.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {p?.category?.name || "N/A"}
                          </p>
                        </div>
                      </div>

                      <p className="text-sm font-semibold">
                        {formatMoney(Number(p?.price || 0))}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Summary */}
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>Quick Summary</CardTitle>
              <p className="text-sm text-muted-foreground">
                Your store has {categories.length} categories &{" "}
                {products.length} products available.
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-xl p-4">
                  <p className="text-sm text-muted-foreground">Categories</p>
                  <p className="text-2xl font-bold">{categories.length}</p>
                </div>

                <div className="border rounded-xl p-4">
                  <p className="text-sm text-muted-foreground">Orders</p>
                  <p className="text-2xl font-bold">{totalOrders}</p>
                </div>

                <div className="border rounded-xl p-4">
                  <p className="text-sm text-muted-foreground">Users</p>
                  <p className="text-2xl font-bold">{totalUsers}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
