"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";

import { useUser } from "@/modules/context/UserContext";

import {
  getUserCart,
  updateCartItem,
  removeCartItem,
  clearUserCart,
} from "@/modules/services/cart/cart.service";
import { createOrder } from "@/modules/services/orders/orders.service";

type CartItemType = {
  _id: string; // cart item id
  product: {
    _id: string;
    name: string;
    price: number;
    originalPrice?: number;
    images?: string[];
    stock?: boolean;
  };
  quantity: number;
};

export default function CartPage() {
  const { userInfo } = useUser();

  const [cartItems, setCartItems] = useState<CartItemType[]>([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [openClearConfirm, setOpenClearConfirm] = useState(false);
  const [confirming, setConfirming] = useState(false);
  // ✅ One Buy Now modal
  const [openOrderModal, setOpenOrderModal] = useState(false);

  // ✅ Fetch cart from DB
  const fetchCart = async () => {
    try {
      setCartLoading(true);

      const res = await getUserCart(userInfo?._id as string);

      if (res?.status) {
        const list = res?.data?.items || res?.data?.data?.items || [];
        setCartItems(Array.isArray(list) ? list : []);
      } else {
        toast.error(res?.message || "Failed to load cart ❌");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to load cart ❌");
    } finally {
      setCartLoading(false);
    }
  };

  useEffect(() => {
    if (userInfo?._id) fetchCart();
  }, [userInfo?._id]);

  // ✅ Optimistic Update Qty (Smooth UI)
  const updateQtyOptimistic = async (cartId: string, newQty: number) => {
    // 1) update UI instantly
    setCartItems((prev) =>
      prev.map((item) =>
        item._id === cartId ? { ...item, quantity: newQty } : item,
      ),
    );

    try {
      // 2) call API silently
      const res = await updateCartItem(cartId, newQty);

      if (!res?.status) {
        toast.error(res?.message || "Update failed ❌");

        // ❌ rollback by refetching
        fetchCart();
      }
    } catch (error: any) {
      toast.error(error?.message || "Update failed ❌");

      // ❌ rollback
      fetchCart();
    }
  };

  // ✅ Increase Qty (NO reload effect)
  const increaseQty = (cartId: string, currentQty: number) => {
    const newQty = currentQty + 1;
    updateQtyOptimistic(cartId, newQty);
  };

  // ✅ Decrease Qty (NO reload effect)
  const decreaseQty = (cartId: string, currentQty: number) => {
    const newQty = Math.max(1, currentQty - 1);
    updateQtyOptimistic(cartId, newQty);
  };

  // ✅ Remove Item
  const removeItem = async (cartId: string) => {
    try {
      const res = await removeCartItem(cartId);

      if (res?.status) {
        toast.success("Item removed ✅");
        fetchCart();
      } else {
        toast.error(res?.message || "Remove failed ❌");
      }
    } catch (error: any) {
      toast.error(error?.message || "Remove failed ❌");
    }
  };

  // ✅ Clear cart
const handleClearCart = async () => {
  try {
    const res = await clearUserCart(userInfo?._id as string);

    if (res?.status) {
      toast.success("Cart cleared ✅");
      setCartItems([]); // ✅ instant UI clear
      setOpenOrderModal(false); // ✅ close order modal if open
      setOpenClearConfirm(false); // ✅ close confirm modal
    } else {
      toast.error(res?.message || "Failed ❌");
    }
  } catch (error: any) {
    toast.error(error?.message || "Failed ❌");
  }
};

const handleConfirmOrder = async () => {
  if (!userInfo?._id) {
    toast.error("Please login first ❌");
    return;
  }

  if (!cartItems.length) {
    toast.error("Cart is empty ❌");
    return;
  }

  // ✅ block if any product out of stock
  const outStock = cartItems.find((i) => i.product?.stock === false);
  if (outStock) {
    toast.error(`${outStock.product?.name} is out of stock ❌`);
    return;
  }

  try {
    setConfirming(true);

    // ✅ Build payload according to backend schema
    const payload = {
      user: userInfo._id,
      items: cartItems.map((item) => ({
        product: item.product._id,
        quantity: item.quantity,
        price: item.product.price,
      })),
      totalAmount: total,
    };

    const res = await createOrder(payload);

    // ✅ backend returns: { status, message, data }
    if (res?.status) {
      toast.success(res?.message || "Order created ✅");

      // ✅ Clear cart after order created
      await clearUserCart(userInfo._id);

      // ✅ update UI instantly
      setCartItems([]);

      // ✅ close modal
      setOpenOrderModal(false);
    } else {
      toast.error(res?.message || "Order failed ❌");
    }
  } catch (error: any) {
    toast.error(error?.message || "Order failed ❌");
  } finally {
    setConfirming(false);
  }
};



  // ✅ Subtotal (ONLY) - NO SHIPPING
  const subtotal = useMemo(() => {
    return cartItems.reduce(
      (sum, item) => sum + (item?.product?.price || 0) * item.quantity,
      0,
    );
  }, [cartItems]);

  const total = subtotal;

  // ✅ ONE Buy Now button action
  const handleBuyNow = () => {
    if (!userInfo?._id) {
      toast.error("Please login first ❌");
      return;
    }

    if (!cartItems.length) {
      toast.error("Cart is empty ❌");
      return;
    }

    // ✅ if any product out of stock, block
    const outStock = cartItems.find((i) => i.product?.stock === false);
    if (outStock) {
      toast.error(`${outStock.product?.name} is out of stock ❌`);
      return;
    }

    setOpenOrderModal(true);
  };

  // ✅ Loading UI
  if (cartLoading) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center bg-gray-50 px-4">
        <p className="text-gray-600 font-medium">Loading cart...</p>
      </section>
    );
  }

  // ✅ Empty Cart UI
  if (!cartItems.length) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white border rounded-3xl p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mt-4">
            Your cart is empty
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            Looks like you haven’t added anything yet.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center justify-center w-full rounded-full bg-red-600 text-white py-3 font-semibold hover:bg-red-700 transition"
          >
            Continue Shopping →
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-10 bg-gray-50">
      <div className="w-[90%] mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Shopping Cart
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Review your items before order ✅
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-full border border-gray-300 px-5 py-2 text-sm font-medium hover:bg-red-50 hover:text-red-600 transition"
            >
              Continue Shopping →
            </Link>

            <button
              onClick={() => setOpenClearConfirm(true)}
              className="inline-flex items-center justify-center rounded-full border border-gray-300 px-5 py-2 text-sm font-medium hover:bg-red-50 hover:text-red-600 transition"
            >
              Clear Cart
            </button>
          </div>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => {
              const product = item.product;
              const price = product?.price || 0;
              const originalPrice = product?.originalPrice || 0;

              const discount =
                originalPrice && originalPrice > price
                  ? Math.round(((originalPrice - price) / originalPrice) * 100)
                  : 0;

              const image = product?.images?.[0] || "/placeholder.png";
              const inStock = product?.stock !== false;

              return (
                <div
                  key={item._id}
                  className="bg-white border rounded-2xl p-4 md:p-5 flex flex-col md:flex-row gap-4 shadow-sm"
                >
                  {/* Image */}
                  <div className="relative w-full md:w-28 h-36 md:h-28 bg-gray-50 rounded-xl overflow-hidden">
                    <Image
                      src={image}
                      alt={product?.name || "Product"}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 120px"
                    />
                    {discount > 0 && (
                      <span className="absolute top-2 left-2 rounded-full bg-red-600 text-white text-xs px-2 py-1">
                        -{discount}%
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {product?.name}
                    </h3>

                    <div className="flex items-center gap-2 mt-2">
                      <p className="text-base font-bold text-gray-900">
                        ${price}
                      </p>

                      {originalPrice > price && (
                        <p className="text-sm text-gray-400 line-through">
                          ${originalPrice}
                        </p>
                      )}
                    </div>

                    {!inStock && (
                      <p className="text-sm text-red-600 mt-2">Out of stock</p>
                    )}

                    {/* Controls */}
                    <div className="flex items-center justify-between mt-4">
                      {/* Qty */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => decreaseQty(item._id, item.quantity)}
                          disabled={item.quantity <= 1}
                          className="h-10 w-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition disabled:opacity-50"
                        >
                          <Minus className="h-4 w-4" />
                        </button>

                        <span className="min-w-[40px] text-center font-semibold text-gray-900">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => increaseQty(item._id, item.quantity)}
                          className="h-10 w-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Remove */}
                      <button
                        onClick={() => removeItem(item._id)}
                        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Line Total */}
                  <div className="flex md:flex-col md:items-end justify-between md:justify-center">
                    <p className="text-sm text-gray-500">Total</p>
                    <p className="text-lg font-bold text-gray-900">
                      ${(price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="bg-white border rounded-2xl p-6 shadow-sm h-fit">
            <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>

            <div className="mt-5 space-y-3 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-gray-900">
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              <div className="border-t pt-3 flex justify-between text-base">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="font-bold text-gray-900">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* ✅ ONE Buy Now Button */}
            <button
              onClick={handleBuyNow}
              className="mt-6 w-full text-center rounded-full py-3 font-semibold border border-gray-300 text-gray-700 hover:bg-red-50 hover:text-red-600 transition"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
      {/* ✅ CLEAR CART CONFIRM MODAL */}
      {openClearConfirm && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900">
              Clear all items?
            </h3>
            <p className="text-sm text-gray-600 mt-2">
              Are you sure you want to remove all items from your cart?
            </p>

            <div className="mt-6 flex gap-3">
              {/* No */}
              <button
                onClick={() => setOpenClearConfirm(false)}
                className="w-full rounded-full py-3 font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
              >
                No
              </button>

              {/* Yes */}
              <button
                onClick={handleClearCart}
                className="w-full rounded-full py-3 font-semibold bg-red-600 text-white hover:bg-red-700 transition"
              >
                Yes, Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ BUY NOW MODAL (ALL CART ITEMS) */}
      {openOrderModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-bold text-gray-900">
                Confirm Your Order
              </h2>

              <button
                onClick={() => setOpenOrderModal(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition"
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            {/* Items */}
            <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
              {cartItems.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center gap-4 border rounded-xl p-3"
                >
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border bg-gray-50">
                    <Image
                      src={item.product?.images?.[0] || "/placeholder.png"}
                      alt={item.product?.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-gray-900 line-clamp-1">
                      {item.product?.name}
                    </h3>

                    <p className="text-sm text-gray-600 mt-1">
                      ${item.product?.price} × {item.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-bold text-gray-900">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="p-5 border-t flex justify-between items-center">
              <p className="text-sm font-semibold text-gray-700">Total</p>
              <p className="text-lg font-bold text-gray-900">
                ${total.toFixed(2)}
              </p>
            </div>

            {/* Footer */}
            <div className="p-4 border-t flex gap-3">
              <button
                onClick={() => setOpenOrderModal(false)}
                className="w-full rounded-full py-3 font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>

              <button
                disabled={confirming}
                onClick={handleConfirmOrder}
                className="w-full rounded-full py-3 font-semibold bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-60"
              >
                {confirming ? "Confirming..." : "Confirm Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
