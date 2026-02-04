"use server";

import { cookies } from "next/headers";

const BASE_URL = `${process.env.BACKEND_URL}/categories`;

export const getAllCategories = async () => {
  const res = await fetch(BASE_URL, { cache: "no-store" });
  return res.json();
};

export const createCategory = async (payload: any) => {
  const token = (await cookies()).get("accessToken")?.value;

  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: token } : {}),
    },
    body: JSON.stringify(payload),
  });

  return res.json();
};

export const updateCategory = async (id: string, payload: any) => {
  const token = (await cookies()).get("accessToken")?.value;

  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: token } : {}),
    },
    body: JSON.stringify(payload),
  });

  return res.json();
};

export const deleteCategory = async (id: string) => {
  const token = (await cookies()).get("accessToken")?.value;

  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: {
      ...(token ? { Authorization: token } : {}),
    },
  });

  return res.json();
};
