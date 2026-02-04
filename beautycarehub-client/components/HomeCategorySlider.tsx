"use client";

import Image from "next/image";
import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getAllCategories } from "@/modules/services/category/category.service";
import { useRouter } from "next/navigation"; // ✅ added

type Item = {
  title: string;
  image: string;
};

const GAP = 24;
const VISIBLE = 6;

export default function HomeCategorySlider() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [index, setIndex] = useState(0);

  const router = useRouter(); // ✅ added
  const CARD_WIDTH = 240;

  // ✅ Fetch categories from API
  const fetchCategories = async () => {
    try {
      setLoading(true);

      const res = await getAllCategories();
      const list = res?.data?.data || res?.data || [];
      let categories = Array.isArray(list) ? list : [];

      categories = categories.filter(
        (c: any) => c?.isActive === undefined || c?.isActive === true
      );

      const mapped: Item[] = categories.map((c: any) => ({
        title: c?.name || "Category",
        image: c?.photo || "",
      }));

      const finalItems = mapped.filter((i) => i.image);

      setItems(finalItems);
      setIndex(0);
    } catch (err) {
      console.log("❌ categories fetch failed");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const maxIndex = useMemo(() => {
    return Math.max(0, items.length - VISIBLE);
  }, [items.length]);

  const next = () => setIndex((p) => (p >= maxIndex ? 0 : p + 1));
  const prev = () => setIndex((p) => (p <= 0 ? maxIndex : p - 1));

  const x = -(index * (CARD_WIDTH + GAP));

  // ✅ Auto slide one by one
  useEffect(() => {
    if (!items.length) return;
    if (items.length <= VISIBLE) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 3000);

    return () => clearInterval(interval);
  }, [maxIndex, items.length]);

  // ✅ Loading UI
  if (loading) {
    return (
      <section className="w-[90%] mx-auto py-14">
        <div className="mx-auto w-full text-center">
          <h2 className="text-[28px] font-semibold text-[#0f172a]">
            Explore Top Categories
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Loading categories...
          </p>
        </div>
      </section>
    );
  }

  // ✅ Empty UI
  if (!items.length) {
    return (
      <section className="w-[90%] mx-auto py-14">
        <div className="mx-auto w-full text-center">
          <h2 className="text-[28px] font-semibold text-[#0f172a]">
            Explore Top Categories
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            No categories found ❌
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="w-[90%] mx-auto py-14">
      {/* Title */}
      <div className="mx-auto w-full text-center">
        <h2 className="text-[28px] font-semibold text-[#0f172a]">
          Explore Top Categories
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Gifts made for every special moment
        </p>
      </div>

      {/* Full width wrapper */}
      <div className="relative mx-auto mt-10 w-full px-6">
        {/* Left Button */}
        {items.length > VISIBLE && (
          <Button
            onClick={prev}
            variant="secondary"
            size="icon"
            className="
              absolute left-0 top-1/2 z-10 h-12 w-12 -translate-y-1/2 
              rounded-full 
              bg-red-600/70 shadow-md backdrop-blur 
              hover:bg-red-700 
              active:scale-95
            "
          >
            <ChevronLeft className="h-5 w-5 text-white" />
          </Button>
        )}

        {/* Right Button */}
        {items.length > VISIBLE && (
          <Button
            onClick={next}
            variant="secondary"
            size="icon"
            className="
              absolute right-0 top-1/2 z-10 h-12 w-12 -translate-y-1/2 
              rounded-full 
              bg-red-600/70 shadow-md backdrop-blur 
              hover:bg-red-700 
              active:scale-95
            "
          >
            <ChevronRight className="h-5 w-5 text-white" />
          </Button>
        )}

        {/* Viewport */}
        <div className="overflow-hidden">
          <motion.div
            className="flex"
            style={{ gap: GAP }}
            animate={{ x }}
            transition={{ type: "spring", stiffness: 140, damping: 20 }}
          >
            {items.map((item, i) => (
              <div
                key={i}
                className="shrink-0 overflow-hidden rounded-b-2xl cursor-pointer" // ✅ cursor pointer
                style={{ width: CARD_WIDTH }}
                onClick={() =>
                  router.push(
                    `/products?category=${encodeURIComponent(
                      item.title.toLowerCase()
                    )}`
                  )
                }
              >
                {/* Image */}
                <div className="relative h-[240px] w-full overflow-hidden rounded-t-[180px] bg-white">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover"
                  />
                </div>

                {/* Bottom */}
                <div className="flex items-center justify-center border border-t-0 rounded-b-2xl py-3 text-sm font-semibold text-[#0f172a] hover:text-red-600">
                  {item.title}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
