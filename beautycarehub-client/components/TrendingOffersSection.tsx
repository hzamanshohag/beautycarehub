"use client";
import { cn } from "@/lib/utils";
import React, {
  ComponentPropsWithoutRef,
  FC,
  ReactNode,
  SVGProps,
  useEffect,
  useMemo,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { getAllTrendingOffers } from "@/modules/services/trendingOffer/trendingOffer.service";

// ---------------- Icons (same as yours) ----------------
const ArrowRightIcon: FC<SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
    fill="currentColor"
    {...props}
  >
    <path
      fillRule="evenodd"
      d="M8.22 2.72a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 8.5H3.75a.75.75 0 0 1 0-1.5h8.19L8.22 3.78a.75.75 0 0 1 0-1.06Z"
      clipRule="evenodd"
    />
  </svg>
);

const TagIcon: FC<SVGProps<SVGSVGElement>> = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const GiftIcon: FC<SVGProps<SVGSVGElement>> = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 12 20 22 4 22 4 12" />
    <rect x="2" y="7" width="20" height="5" />
    <line x1="12" y1="22" x2="12" y2="7" />
    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
  </svg>
);

const HeartIcon: FC<SVGProps<SVGSVGElement>> = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const SparklesIcon: FC<SVGProps<SVGSVGElement>> = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

// ---------------- Types ----------------
export type Offer = {
  _id: string;
  title: string;
  description: string;
  image: string;
  ctaLink: string;
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
  className?: string;
}

export const BentoGrid: FC<BentoGridProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[22rem] grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export interface BentoCardProps extends ComponentPropsWithoutRef<"div"> {
  name: string;
  className: string;
  background: ReactNode;
  Icon?: React.ElementType;
  description: string;
  href?: string;
  cta?: string;
}

export const BentoCard: FC<BentoCardProps> = ({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta,
  ...props
}) => (
  <div
    key={name}
    className={cn(
      "group relative flex flex-col justify-between overflow-hidden rounded-xl",
      "bg-white [box-shadow:0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)]",
      "transform-gpu dark:bg-black dark:[border:1px_solid_rgba(255,255,255,.1)] dark:[box-shadow:0_-20px_80px_-20px_#ffffff1f_inset]",
      className
    )}
    {...props}
  >
    <div>{background}</div>

    <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-2 p-6 transition-all duration-300 group-hover:-translate-y-10">
      {/* ✅ Title */}
      <h3 className="text-xl font-semibold text-white drop-shadow-md">
        {name}
      </h3>

      {/* ✅ Description */}
      <p className="max-w-lg text-white/80 drop-shadow-sm">{description}</p>

      {/* ✅ CTA Button */}
      <Link
        href={href || "#"}
        className="pointer-events-auto mt-2 inline-flex w-fit items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-red-700 active:scale-[0.98]"
      >
        {cta}
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </div>

    <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-hover:bg-black/[.05]" />
  </div>
);

// ✅ MAIN COMPONENT WITH FETCH
export default function TrendingOffersSection() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      const res = await getAllTrendingOffers();

      // ✅ adjust based on your API response structure
      const list = res?.data?.data || res?.data || [];

      setOffers(Array.isArray(list) ? list : []);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load offers ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const activeOffers = useMemo(() => {
    return offers
      .filter((offer) => offer.isActive)
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 4);
  }, [offers]);

  if (!loading && activeOffers.length === 0) return null;

  const icons = [TagIcon, GiftIcon, HeartIcon, SparklesIcon];

  const bgColors = [
    "bg-red-50 dark:bg-red-950/20",
    "bg-amber-50 dark:bg-amber-950/20",
    "bg-pink-50 dark:bg-pink-950/20",
    "bg-purple-50 dark:bg-purple-950/20",
  ];

  const features = [
    {
      name: activeOffers[0]?.title || "Special Offer",
      description: activeOffers[0]?.description || "Amazing deals just for you",
      href: `/product/${activeOffers[0]?.ctaLink || "#"}`,
      cta: "Shop Now",
      className: "lg:col-span-2",
      Icon: icons[0],
      background: (
        <>
          <div className={cn("absolute inset-0", bgColors[0])} />
          {activeOffers[0]?.image && (
            <div className="absolute inset-0">
              <Image
                src={activeOffers[0].image}
                alt={activeOffers[0].title}
                fill
                className="object-cover"
              />

              {/* ✅ Theme overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/10" />
            </div>
          )}
        </>
      ),
    },
    {
      name: activeOffers[3]?.title || "Featured Deal",
      description: activeOffers[3]?.description || "Limited time offer",
      href: `/product/${activeOffers[3]?.ctaLink || "#"}`,
      cta: "Shop Now",
      className: "lg:col-span-1",
      Icon: icons[3],
      background: (
        <>
          <div className={cn("absolute inset-0", bgColors[3])} />
          {activeOffers[3]?.image && (
            <div className="absolute inset-0">
              <Image
                src={activeOffers[3].image}
                alt={activeOffers[3].title}
                fill
                className="object-cover"
              />

              {/* ✅ Theme overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/10" />
            </div>
          )}
        </>
      ),
    },
    {
      name: activeOffers[2]?.title || "Hot Deal",
      description: activeOffers[2]?.description || "Don't miss out",
      href: `/product/${activeOffers[2]?.ctaLink || "#"}`,
      cta: "Shop Now",
      className: "lg:col-span-1",
      Icon: icons[2],
      background: (
        <>
          <div className={cn("absolute inset-0", bgColors[2])} />
          {activeOffers[2]?.image && (
            <div className="absolute inset-0">
              <Image
                src={activeOffers[2].image}
                alt={activeOffers[2].title}
                fill
                className="object-cover"
              />

              {/* ✅ Theme overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/10" />
            </div>
          )}
        </>
      ),
    },
    {
      name: activeOffers[1]?.title || "Exclusive Offer",
      description: activeOffers[1]?.description || "Special discount",
      href: `/product/${activeOffers[1]?.ctaLink || "#"}`,
      cta: "Shop Now",
      className: "lg:col-span-2",
      Icon: icons[1],
      background: (
        <>
          <div className={cn("absolute inset-0", bgColors[1])} />
          {activeOffers[1]?.image && (
            <div className="absolute inset-0">
              <Image
                src={activeOffers[1].image}
                alt={activeOffers[1].title}
                fill
                className="object-cover"
              />

              {/* ✅ Theme overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/10" />
            </div>
          )}
        </>
      ),
    },
  ];

  return (
    <section className="w-full py-10">
      <div className="w-[90%] mx-auto px-4">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-[#abc2d3]">
            Trending Offers
          </h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Don't miss out on these amazing deals!
          </p>
        </div>

        {/* ✅ Loading */}
        {loading && (
          <p className="text-sm text-gray-500 text-center py-10">
            Loading offers...
          </p>
        )}

        {/* ✅ Grid */}
        {!loading && (
          <BentoGrid>
            {features.map((feature, idx) => (
              <BentoCard key={idx} {...feature} />
            ))}
          </BentoGrid>
        )}
      </div>
    </section>
  );
}
