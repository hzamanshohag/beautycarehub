"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";

import { getAllProductsPublic } from "@/modules/services/product/product.service";
import { getAllCategories } from "@/modules/services/category/category.service";

// ✅ Product Badge Enum (optional)
export enum ProductBadge {
  HOT = "Hot Deal",
  NEW = "New",
  SALE = "Sale",
  FEATURED = "Featured",
  LIMITED = "Limited Offer",
}

// ✅ Category Type
type Category = {
  _id: string;
  name: string;
  photo?: string;
  isActive?: boolean;
};

// ✅ Product Type (Backend)
export type Product = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: Category;
  price: number;
  originalPrice?: number;
  images: string[];
  stock: boolean;
  status: "enable" | "disable";
  badge?: ProductBadge | string;
  isNewArrivals?: boolean;
  isBestDeal?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

// ✅ Response Meta
type Meta = {
  page: number;
  limit: number;
  total: number;
  sortOrder: "asc" | "desc";
  totalPages: number;
};

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // ✅ URL Query Params
  const queryCategory = searchParams.get("category") || "all";
  const querySearch = searchParams.get("search") || "";
  const queryPage = Number(searchParams.get("page") || "1");
  const queryLimit = Number(searchParams.get("limit") || "12");
  const sortOrder = (searchParams.get("sortOrder") || "desc") as "asc" | "desc";

  // ✅ State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  const [meta, setMeta] = useState<Meta>({
    page: 1,
    limit: queryLimit,
    total: 0,
    sortOrder: "desc",
    totalPages: 1,
  });

  // ✅ Controlled Inputs
  const [search, setSearch] = useState(querySearch);
  const [selectedCategory, setSelectedCategory] = useState(queryCategory);

  // ✅ Sync state when query changes
  useEffect(() => {
    setSearch(querySearch);
    setSelectedCategory(queryCategory);
  }, [querySearch, queryCategory]);

  // ✅ Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await getAllCategories();

      // ✅ your backend will likely return res.data or res.data.data
      const list = res?.data || res?.data?.data || [];

      setCategories(Array.isArray(list) ? list : []);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load categories ❌");
    }
  };

  // ✅ Fetch products from API
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const res = await getAllProductsPublic({
        search: querySearch || undefined,
        category: queryCategory !== "all" ? queryCategory : undefined,
        page: queryPage,
        limit: queryLimit,
        sortOrder,
      });

      const list = res?.data?.data || [];
      const metaInfo = res?.data?.meta;

      setProducts(Array.isArray(list) ? list : []);

      if (metaInfo) {
        setMeta(metaInfo);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load products ❌");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch both on load
  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [querySearch, queryCategory, queryPage, queryLimit, sortOrder]);

  // ✅ Only enabled products
  const activeProducts = useMemo(() => {
    return products.filter((p) => p.status === "enable");
  }, [products]);

  // ✅ Update URL Query
  const updateQuery = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    params.set("page", "1"); // reset page when filtering
    router.push(`/products?${params.toString()}`);
  };

  // ✅ Pagination Change
  const changePage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`/products?${params.toString()}`);
  };

  return (
    <section className="w-full py-10 bg-gray-50">
      <div className="w-[90%] mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-7">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              All Products
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Search & filter products from API ✅
            </p>
          </div>

          {/* Search */}
          <div className="w-full md:max-w-md">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full h-12 pl-12 pr-4 rounded-full border border-gray-300 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200"
              />
            </div>

            <button
              onClick={() => updateQuery("search", search)}
              className="mt-3 w-full rounded-full bg-red-600 text-white py-2 font-semibold hover:bg-red-700 transition"
            >
              Search →
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          {/* Category */}
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="h-5 w-5 text-red-600" />
            <p className="text-sm font-semibold text-gray-900">Category:</p>

            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                updateQuery("category", e.target.value);
              }}
              className="h-11 rounded-full border border-gray-300 px-4 text-sm outline-none"
            >
              <option value="all">All Categories</option>

              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Order */}
          <div className="flex items-center gap-3">
            <p className="text-sm font-semibold text-gray-900">Sort:</p>

            <select
              value={sortOrder}
              onChange={(e) => updateQuery("sortOrder", e.target.value)}
              className="h-11 rounded-full border border-gray-300 px-4 text-sm outline-none"
            >
              <option value="asc">Category A → Z</option>
              <option value="desc">Category Z → A</option>
            </select>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16 text-gray-500">
            Loading products...
          </div>
        )}

        {/* Products Grid */}
        {!loading && activeProducts.length === 0 ? (
          <div className="bg-white border rounded-2xl p-10 text-center shadow-sm">
            <p className="text-lg font-semibold text-gray-900">
              No products found 😥
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {activeProducts.map((product) => {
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
                  key={product._id}
                  className="group rounded-2xl border bg-white overflow-hidden hover:shadow-md transition"
                >
                  {/* Image */}
                  <div className="relative w-full h-52 bg-gray-50 overflow-hidden">
                    <Image
                      src={img}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover group-hover:scale-105 transition duration-300"
                    />

                    {discount > 0 && (
                      <span className="absolute top-2 left-2 bg-red-600 text-white text-xs px-3 py-1 rounded-full">
                        -{discount}%
                      </span>
                    )}

                    {product.badge && (
                      <span className="absolute bottom-2 left-2 bg-black/70 text-white text-[11px] px-2 py-1 rounded-md">
                        {product.badge}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <p className="text-[11px] text-gray-500 mb-1">
                      {product.category?.name}
                    </p>

                    <h3 className="text-sm font-bold text-gray-900 line-clamp-1">
                      {product.name}
                    </h3>

                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {product.description}
                    </p>

                    {/* Price */}
                    <div className="flex items-center gap-2 mt-3">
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

                    {/* Button */}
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
        )}

        {/* Pagination */}
        {!loading && meta.totalPages > 1 && (
          <div className="flex justify-center mt-10 gap-2 flex-wrap">
            {Array.from({ length: meta.totalPages }).map((_, i) => {
              const page = i + 1;
              const active = page === meta.page;

              return (
                <button
                  key={page}
                  onClick={() => changePage(page)}
                  className={`h-10 w-10 rounded-full border text-sm font-semibold transition ${
                    active
                      ? "bg-red-600 text-white border-red-600"
                      : "bg-white text-gray-700 hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  {page}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
