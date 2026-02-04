"use server";

import { cookies } from "next/headers";

const BASE_URL = `${process.env.BACKEND_URL}/hero`;

export const getAllHero = async () => {
  const res = await fetch(BASE_URL, { cache: "no-store" });
  return res.json();
};

export const createHero = async (payload: any) => {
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

export const updateHero = async (id: string, payload: any) => {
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

export const deleteHero = async (id: string) => {
  const token = (await cookies()).get("accessToken")?.value;

  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: {
      ...(token ? { Authorization: token } : {}),
    },
  });

  return res.json();
};
