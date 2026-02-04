"use client";

import {
  getAllOrdersAdmin,
  updateOrderStatus,
  updatePaymentStatus,
} from "@/modules/services/orders/orders.service";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Eye, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Order, OrderStatus, PaymentStatus } from "@/modules/Type/order.types";

type OrderType = Order;

const ORDER_STATUSES: OrderStatus[] = [
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = ["pending", "paid", "failed"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Search + Pagination
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // ✅ View modal
  const [openView, setOpenView] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderType | null>(null);

  // ✅ Fetch Orders
  const fetchOrders = async () => {
    try {
      setLoading(true);

      const res = await getAllOrdersAdmin();
      const list = res?.data || [];

      setOrders(Array.isArray(list) ? list : []);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load orders ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ✅ Search filter
  const filteredOrders = useMemo(() => {
    if (!searchText.trim()) return orders;

    const q = searchText.toLowerCase();

    return orders.filter((o) => {
      const id = o?._id?.toLowerCase() || "";
      const uname = o?.user?.name?.toLowerCase() || "";
      const uemail = o?.user?.email?.toLowerCase() || "";

      return id.includes(q) || uname.includes(q) || uemail.includes(q);
    });
  }, [orders, searchText]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText]);

  // ✅ Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredOrders.slice(start, start + itemsPerPage);
  }, [filteredOrders, currentPage]);

  // ✅ Open modal
  const openViewModal = (order: OrderType) => {
    setSelectedOrder(order);
    setOpenView(true);
  };

  // ✅ Close modal
  const closeViewModal = () => {
    setOpenView(false);
    setSelectedOrder(null);
  };

  // ✅ Update Order Status
  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderStatus,
  ) => {
    try {
      const res = await updateOrderStatus(orderId, status);

      if (res?.status) {
        toast.success("Order status updated ✅");
        fetchOrders();
      } else {
        toast.error(res?.message || "Update failed ❌");
      }
    } catch (err: any) {
      toast.error(err?.message || "Update failed ❌");
    }
  };

  // ✅ Update Payment Status
  const handleUpdatePaymentStatus = async (
    orderId: string,
    status: PaymentStatus,
  ) => {
    try {
      const res = await updatePaymentStatus(orderId, status);

      if (res?.status) {
        toast.success("Payment status updated ✅");
        fetchOrders();
      } else {
        toast.error(res?.message || "Update failed ❌");
      }
    } catch (err: any) {
      toast.error(err?.message || "Update failed ❌");
    }
  };

  return (
    <div className="p-4 md:p-6 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold">Orders</h1>
      </div>

      {/* ✅ Search */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by Order ID / User Name / Email..."
            className="pl-9"
          />
        </div>

        {searchText && (
          <Button
            variant="outline"
            className="w-full md:w-auto"
            onClick={() => setSearchText("")}
          >
            Clear
          </Button>
        )}
      </div>

      {/* ✅ Table */}
      <div className="overflow-x-auto border rounded-lg bg-white">
        <table className="w-full text-sm min-w-275">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="text-left px-4 py-3">Order ID</th>
              <th className="text-left px-4 py-3">User</th>
              <th className="text-left px-4 py-3">Total</th>
              <th className="text-left px-4 py-3">Payment</th>
              <th className="text-left px-4 py-3">Order Status</th>
              <th className="text-right px-4 py-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-6">
                  Loading...
                </td>
              </tr>
            ) : paginatedOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500">
                  No orders found ❌
                </td>
              </tr>
            ) : (
              paginatedOrders.map((o) => (
                <tr key={o._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{o._id}</td>

                  <td className="px-4 py-3">
                    <p className="font-medium">{o?.user?.name || "N/A"}</p>
                    <p className="text-xs text-gray-500">
                      {o?.user?.email || ""}
                    </p>
                  </td>

                  <td className="px-4 py-3 font-semibold">
                    ${o?.totalAmount || 0}
                  </td>

                  {/* ✅ Payment Status */}
                  <td className="px-4 py-3">
                    <select
                      value={o.paymentStatus}
                      onChange={(e) =>
                        handleUpdatePaymentStatus(
                          o._id,
                          e.target.value as PaymentStatus,
                        )
                      }
                      className="border rounded-md px-2 py-1 text-sm bg-white"
                    >
                      {PAYMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* ✅ Order Status */}
                  <td className="px-4 py-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) =>
                        handleUpdateOrderStatus(
                          o._id,
                          e.target.value as OrderStatus,
                        )
                      }
                      className="border rounded-md px-2 py-1 text-sm bg-white"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* ✅ Actions */}
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openViewModal(o)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mt-5">
          <p className="text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </p>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Prev
            </Button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const page = i + 1;
              return (
                <Button
                  key={page}
                  variant={page === currentPage ? "default" : "outline"}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              );
            })}

            <Button
              variant="outline"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* ✅ View Modal ✅ */}
      <Dialog
        open={openView}
        onOpenChange={(open) => {
          // ✅ When user clicks outside / ESC this will run
          
        }}
      >
        <DialogContent className="w-[95vw] max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle>Order Details</DialogTitle>
                <DialogDescription>
                  View full order information here.
                </DialogDescription>
              </div>

              {/* ✅ Close button */}
              <button
                onClick={closeViewModal}
                className="p-2 rounded-full hover:bg-red-300 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 text-sm">
              <div className="border rounded-lg p-4 space-y-2">
                <p>
                  <span className="font-semibold">Order ID:</span>{" "}
                  {selectedOrder._id}
                </p>

                <p>
                  <span className="font-semibold">User:</span>{" "}
                  {selectedOrder?.user?.name || "N/A"} (
                  {selectedOrder?.user?.email || "N/A"})
                </p>

                <p>
                  <span className="font-semibold">Total:</span> $
                  {selectedOrder.totalAmount}
                </p>

                <p>
                  <span className="font-semibold">Payment:</span>{" "}
                  {selectedOrder.paymentStatus}
                </p>

                <p>
                  <span className="font-semibold">Status:</span>{" "}
                  {selectedOrder.orderStatus}
                </p>
              </div>

              {/* ✅ Items */}
              <div className="border rounded-lg p-4">
                <p className="font-semibold mb-3">Items</p>

                <div className="space-y-3">
                  {selectedOrder?.items?.map((it, idx) => {
                    const name = it?.product?.name || "Product not found";
                    const image =
                      it?.product?.images?.[0] || "/placeholder.png";

                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 border rounded-lg p-3"
                      >
                        <img
                          src={image}
                          alt={name}
                          className="w-14 h-14 rounded-md object-cover border"
                        />

                        <div className="flex-1">
                          <p className="font-medium">{name}</p>
                          <p className="text-xs text-gray-500">
                            Qty: {it?.quantity || 0} × ${it?.price || 0}
                          </p>
                        </div>

                        <p className="font-semibold">
                          ${Number(it?.price || 0) * Number(it?.quantity || 0)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
