"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock,
  Ban,
} from "lucide-react";
import { toast } from "sonner";
import { getSinglelOrdersAdmin } from "@/modules/services/orders/orders.service";


type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";
type PaymentStatus = "pending" | "paid" | "failed";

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
  paymentStatus: PaymentStatus;
  totalAmount: number;
  items: OrderItem[];
};

const statusBadge: Record<OrderStatus, string> = {
  processing: "bg-amber-100 text-amber-700 border-amber-200",
  shipped: "bg-blue-100 text-blue-700 border-blue-200",
  delivered: "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
};

const paymentBadge: Record<PaymentStatus, string> = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  paid: "bg-green-100 text-green-700 border-green-200",
  failed: "bg-red-100 text-red-700 border-red-200",
};

const statusIcon: Record<OrderStatus, any> = {
  processing: Clock,
  shipped: Truck,
  delivered: CheckCircle2,
  cancelled: Ban,
};

export default function OrderDetailsPage() {
  const params = useParams();
  const id = params?.id as string;

  const [order, setOrder] = useState<OrderType | null>(null);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch order by id
  const fetchOrder = async () => {
    if (!id) return;

    try {
      setLoading(true);

      const res = await getSinglelOrdersAdmin(id);
      console.log("res", res);
      if (res?.status) {
        setOrder(res?.data);
      } else {
        toast.error(res?.message || "Order not found ❌");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load order ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const totalItems = useMemo(() => {
    if (!order?.items?.length) return 0;
    return order.items.reduce((sum, i) => sum + i.quantity, 0);
  }, [order]);

  // ✅ Loading UI
  if (loading) {
    return (
      <div className="bg-white border rounded-3xl p-6 shadow-sm text-center text-gray-500">
        Loading order details...
      </div>
    );
  }

  // ✅ Empty UI
  if (!order) {
    return (
      <div className="bg-white border rounded-3xl p-6 shadow-sm text-center">
        <p className="text-lg font-semibold text-gray-900">
          Order not found 😥
        </p>
        <Link
          href="/dashboard/orders"
          className="inline-flex mt-4 rounded-full bg-red-600 text-white px-6 py-3 font-semibold hover:bg-red-700 transition"
        >
          Back to Orders →
        </Link>
      </div>
    );
  }

  const StatusIcon = statusIcon[order.orderStatus];

  return (
    <div className="bg-white border rounded-3xl p-6 shadow-sm">
      {/* Top actions */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold hover:bg-red-50 hover:text-red-600 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        <Link
          href="/products"
          className="inline-flex items-center justify-center rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold hover:bg-red-50 hover:text-red-600 transition"
        >
          Continue Shopping →
        </Link>
      </div>

      {/* Title */}
      <h1 className="text-2xl font-bold text-gray-900">Order Details</h1>
      <p className="text-sm text-gray-600 mt-2">
        Order ID:{" "}
        <span className="font-semibold text-gray-900">{order._id}</span>
      </p>

      {/* Summary boxes */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Status */}
        <div className="rounded-2xl border bg-gray-50 p-4">
          <p className="text-sm text-gray-600">Order Status</p>

          <div
            className={`mt-2 inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border ${statusBadge[order.orderStatus]}`}
          >
            <StatusIcon className="h-4 w-4" />
            {order.orderStatus.toUpperCase()}
          </div>
        </div>

        {/* Payment */}
        <div className="rounded-2xl border bg-gray-50 p-4">
          <p className="text-sm text-gray-600">Payment Status</p>

          <div
            className={`mt-2 inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border ${paymentBadge[order.paymentStatus]}`}
          >
            <PackageCheck className="h-4 w-4" />
            {order.paymentStatus.toUpperCase()}
          </div>
        </div>

        {/* Date */}
        <div className="rounded-2xl border bg-gray-50 p-4">
          <p className="text-sm text-gray-600">Order Date</p>
          <p className="text-lg font-bold text-gray-900 mt-1">
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        {/* Total */}
        <div className="rounded-2xl border bg-gray-50 p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Amount</p>
            <p className="text-lg font-bold text-gray-900 mt-1">
              ${order.totalAmount.toFixed(2)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-gray-600">Items</p>
            <p className="text-lg font-bold text-gray-900 mt-1">{totalItems}</p>
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Order Items</h2>

        <div className="space-y-4">
          {order.items.map((item, idx) => {
            const img = item.product?.images?.[0] || "/placeholder.png";
            const lineTotal = item.price * item.quantity;

            return (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center gap-4 border rounded-2xl p-4 bg-gray-50"
              >
                <div className="relative w-20 h-20 rounded-xl overflow-hidden border bg-white">
                  <Image
                    src={img}
                    alt={item.product?.name || "Product"}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1">
                  <p className="font-bold text-gray-900 line-clamp-1">
                    {item.product?.name}
                  </p>

                  <p className="text-sm text-gray-600 mt-1">
                    ${item.price} × {item.quantity}
                  </p>
                </div>

                <p className="text-sm font-bold text-gray-900">
                  ${lineTotal.toFixed(2)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
