"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getAllProductsPublic } from "@/modules/services/product/product.service";
import { toast } from "sonner";
export enum ProductBadge {
  HOT = "Hot Deal",
  NEW = "New",
  SALE = "Sale",
  FEATURED = "Featured",
  LIMITED = "Limited Offer",
}

export type Product = {
  _id?: string;
  name: string;
  slug: string;
  description: string;
  category: any;
  price: number;
  originalPrice?: number;
  images: string[];
  stock: boolean;
  status: "enable" | "disable";
  badge?: ProductBadge;
  isBestDeal?: boolean;
  isNewArrivals?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export default function NewArrivalsSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch products from backend
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const res = await getAllProductsPublic({ page: 1, limit: 50 });

      // ✅ FIXED: correct nested array
      const list = res?.data?.data || [];

      setProducts(Array.isArray(list) ? list : []);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load products ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ✅ Featured products logic (enable + in stock + best deal/featured badge)
  const featuredProducts = useMemo(() => {
    return products
      .filter(
        (p) =>
          p?.status === "enable" &&
          p?.stock === true &&
          (p?.isNewArrivals === true || p?.badge === ProductBadge.NEW)
      )
      .sort(
        (a, b) =>
          new Date(b?.createdAt || "").getTime() -
          new Date(a?.createdAt || "").getTime()
      )
      .slice(0, 8);
  }, [products]);

  // ✅ Add to cart handler
  const handleAddToCart = (product: Product) => {
    console.log("Added to cart:", product);
    toast.success(`${product.name} added to cart ✅`);
  };

  return (
    <section className="w-[90%] mx-auto py-10">
      <div className="mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold">
              New Arrivals
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              New products from our store
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-full border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-red-50 hover:text-red-600 transition"
          >
            View All Products →
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <p className="text-sm text-gray-500 text-center py-10">
            Loading products...
          </p>
        )}

        {/* Empty */}
        {!loading && featuredProducts.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-10">
            No featured products found ❌
          </p>
        )}

        {/* Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {featuredProducts.map((product) => {
            const img = product.images?.[0] || "/placeholder.png";

            const discount =
              product.originalPrice && product.originalPrice > product.price
                ? Math.round(
                    ((product.originalPrice - product.price) /
                      product.originalPrice) *
                      100
                  )
                : 0;

            return (
              <div
                key={product?._id}
                className="group rounded-xl border bg-white overflow-hidden hover:shadow-md transition"
              >
                {/* Image */}
                <div className="relative w-full h-52 sm:h-56 md:h-60 bg-gray-50 overflow-hidden">
                  <Image
                    src={img}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover group-hover:scale-105 transition duration-300"
                  />

                  {discount > 0 && (
                    <span className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded-md">
                      -{discount}%
                    </span>
                  )}

                  {/* Optional badge show */}
                  {product?.badge && (
                    <span className="absolute bottom-2 left-2 bg-black/70 text-white text-[11px] px-2 py-1 rounded-md">
                      {product.badge}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-3">
                  <h3 className="text-sm font-semibold line-clamp-1">
                    {product.name}
                  </h3>

                  <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                    {product.description}
                  </p>

                  {/* Price */}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-base font-bold text-red-600">
                      ${product.price}
                    </span>

                    {product.originalPrice &&
                      product.originalPrice > product.price && (
                        <span className="text-sm text-gray-400 line-through">
                          ${product.originalPrice}
                        </span>
                      )}
                  </div>

                  {/* Buttons */}
                  <Link
                    href={`/products/${product.slug}`}
                    className="mt-4 block w-full text-center text-sm font-semibold bg-red-600 text-white py-2 rounded-full hover:bg-red-700 transition"
                  >
                    View Product
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
