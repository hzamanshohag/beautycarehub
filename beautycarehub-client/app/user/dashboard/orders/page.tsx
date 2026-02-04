"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, Truck, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";

import { useUser } from "@/modules/context/UserContext";
import { getUserOrders } from "@/modules/services/orders/orders.service";

type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";

type OrderItem = {
  product: {
    _id: string;
    name: string;
    images?: string[];
    price: number;
  };
  quantity: number;
  price: number;
};

type OrderType = {
  _id: string;
  createdAt: string;
  orderStatus: OrderStatus;
  totalAmount: number;
  items: OrderItem[];
};

const statusStyles: Record<OrderStatus, string> = {
  processing: "bg-amber-100 text-amber-700 border-amber-200",
  shipped: "bg-blue-100 text-blue-700 border-blue-200",
  delivered: "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
};

const statusIcon: Record<OrderStatus, any> = {
  processing: Clock,
  shipped: Truck,
  delivered: CheckCircle2,
  cancelled: Package,
};

export default function UserOrdersPage() {
  const { userInfo } = useUser();

  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    if (!userInfo?._id) return;

    try {
      setLoading(true);

      const res = await getUserOrders(userInfo._id);

      if (res?.status) {
        const list = res?.data || res?.data?.data || [];
        setOrders(Array.isArray(list) ? list : []);
      } else {
        toast.error(res?.message || "Failed to load orders ❌");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to load orders ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userInfo?._id]);

  return (
    <div className="bg-white border rounded-3xl p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            My Orders
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            Track your recent purchases & delivery status ✅
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex items-center justify-center rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold hover:bg-red-50 hover:text-red-600 transition"
        >
          Continue Shopping →
        </Link>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mt-8 text-center text-gray-500 font-medium">
          Loading orders...
        </div>
      )}

      {/* Orders List */}
      {!loading && orders.length > 0 && (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const Icon = statusIcon[order.orderStatus];

            return (
              <div
                key={order._id}
                className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border rounded-2xl p-4 bg-gray-50"
              >
                {/* Left Info */}
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    #{order._id.slice(-8).toUpperCase()}
                  </p>

                  <p className="text-xs text-gray-500 mt-1">
                    Order Date: {new Date(order.createdAt).toLocaleDateString()}
                  </p>

                  <p className="text-xs text-gray-500 mt-1">
                    Items: {order.items?.length || 0}
                  </p>
                </div>

                {/* Status */}
                <div
                  className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border ${
                    statusStyles[order.orderStatus]
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {order.orderStatus.toUpperCase()}
                </div>

                {/* Right Side */}
                <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto">
                  <p className="text-sm font-bold text-gray-900">
                    ${order.totalAmount.toFixed(2)}
                  </p>

                  <Link
                    href={`/user/dashboard/orders/${order._id}`}
                    className="rounded-full bg-red-600 text-white px-5 py-2 text-sm font-semibold hover:bg-red-700 transition"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!loading && orders.length === 0 && (
        <div className="mt-10 text-center border rounded-2xl p-10 bg-gray-50">
          <p className="text-lg font-semibold text-gray-900">
            You don’t have any orders yet 😥
          </p>
          <p className="text-sm text-gray-600 mt-2">
            Start shopping and your orders will appear here.
          </p>

          <Link
            href="/products"
            className="mt-5 inline-flex items-center justify-center rounded-full bg-red-600 text-white px-6 py-3 font-semibold hover:bg-red-700 transition"
          >
            Browse Products →
          </Link>
        </div>
      )}
    </div>
  );
}
