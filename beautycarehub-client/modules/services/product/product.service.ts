"use server";

import { cookies } from "next/headers";

const BASE_URL = `${process.env.BACKEND_URL}`;

/** ✅ Get token from cookies */
const getToken = async () => {
  const cookieStore = await cookies(); // (your next version makes cookies async)
  return cookieStore.get("accessToken")?.value;
};

/** ✅ Admin Authorization Headers */
const authHeaders = async () => {
  const token = await getToken();

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `${token}` } : {}),
  };
};

/** ✅ Get All Products (Public) */
export const getAllProductsPublic = async (params?: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}) => {
  const query = new URLSearchParams();

  if (params?.search) query.append("search", params.search);
  if (params?.category) query.append("category", params.category);
  if (params?.page) query.append("page", String(params.page));
  if (params?.limit) query.append("limit", String(params.limit));
  if (params?.sortOrder) query.append("sortOrder", params.sortOrder);

  const url = query.toString() ? `${BASE_URL}/products?${query}` : BASE_URL;

  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  return res.json();

  
};

/** ✅ Get Single Product by ID (Public) */
export const getSingleProductByID = async (id: string) => {
  const res = await fetch(`${BASE_URL}/product/${id}`, {
    method: "GET",
    cache: "no-store",
  });
  return res.json();
};


/** ✅ Get Single Product by Slug (Public) */
export const getSingleProductBySlug = async (slug: string) => {
  const res = await fetch(`${BASE_URL}/products/${slug}`, {
    method: "GET",
    cache: "no-store",
  });

  return res.json();
};

/* ==========================
✅ ADMIN ROUTES (Token Required)
========================== */

/** ✅ Create Product (Admin) */
export const createProduct = async (payload: any) => {
  const res = await fetch(`${BASE_URL}/products`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  return res.json();
};

/** ✅ Get All Products (Admin) */
export const getAllProductsAdmin = async (params?: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}) => {
  const query = new URLSearchParams();

  if (params?.search) query.append("search", params.search);
  if (params?.category) query.append("category", params.category);
  if (params?.page) query.append("page", String(params.page));
  if (params?.limit) query.append("limit", String(params.limit));
  if (params?.sortOrder) query.append("sortOrder", params.sortOrder);

  const url = query.toString()
    ? `${BASE_URL}/products?${query}`
    : `${BASE_URL}/products`;
      
  const res = await fetch(url, {
    method: "GET",
    headers: await authHeaders(),
    cache: "no-store",
  });
console.log("res", res);
  return res.json();
};

/** ✅ Get Single Product by ID (Admin) */
export const getSingleProductAdmin = async (id: string) => {
  const res = await fetch(`${BASE_URL}/product/${id}`, {
    method: "GET",
    cache: "no-store",
  });
  return res.json();
};

/** ✅ Update Product (Admin) */
export const updateProduct = async (productId: string, payload: any) => {
  const res = await fetch(`${BASE_URL}/products/${productId}`, {
    method: "PUT",
    headers: await authHeaders(),
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  return res.json();
};

/** ✅ Delete Product (Admin) */
export const deleteProduct = async (productId: string) => {
  const res = await fetch(`${BASE_URL}/products/${productId}`, {
    method: "DELETE",
    headers: await authHeaders(),
    cache: "no-store",
  });

  return res.json();
};

