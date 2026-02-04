"use server";

import { cookies } from "next/headers";

const BASE_URL = `${process.env.BACKEND_URL}`;

/** ✅ Get token from cookies */
const getToken = async () => {
  const cookieStore = await cookies();
  return cookieStore.get("accessToken")?.value;
};

/** ✅ Auth headers */
const authHeaders = async () => {
  const token = await getToken();

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `${token}` } : {}),
  };
};

/* ======================
✅ PUBLIC ROUTES
====================== */

/** ✅ Get All Reviews (Public) */
export const getAllReviewsPublic = async (params?: {
  page?: number;
  limit?: number;
}) => {
  const query = new URLSearchParams();

  if (params?.page) query.append("page", String(params.page));
  if (params?.limit) query.append("limit", String(params.limit));

  // ✅ FIX: always include /reviews
  const url = query.toString()
    ? `${BASE_URL}/reviews?${query.toString()}`
    : `${BASE_URL}/reviews`;

  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  return res.json();
};

/** ✅ Get Single Review (Public) */
export const getSingleReviewPublic = async (reviewId: string) => {
  const res = await fetch(`${BASE_URL}/reviews/${reviewId}`, {
    method: "GET",
    cache: "no-store",
  });

  return res.json();
};

/* ======================
✅ ADMIN ROUTES
====================== */

/** ✅ Create Review (Admin) */
export const createReviewAdmin = async (payload: any) => {
  const res = await fetch(`${BASE_URL}/reviews`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  return res.json();
};

/** ✅ Approve Review (Admin) */
export const approveReviewAdmin = async (reviewId: string) => {
  const res = await fetch(`${BASE_URL}/reviews/${reviewId}/approve`, {
    method: "PUT",
    headers: await authHeaders(),
    cache: "no-store",
  });

  return res.json();
};

/** ✅ Delete Review (Admin) */
export const deleteReviewAdmin = async (reviewId: string) => {
  const res = await fetch(`${BASE_URL}/reviews/${reviewId}`, {
    method: "DELETE",
    headers: await authHeaders(),
    cache: "no-store",
  });

  return res.json();
};

/** ✅ Update Review (Admin) */
export const updateReviewAdmin = async (reviewId: string, payload: any) => {
  const res = await fetch(`${BASE_URL}/reviews/${reviewId}`, {
    method: "PUT",
    headers: await authHeaders(),
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  return res.json();
};
