import { Carousel } from "@/components/carousel";
import FAQSection, { FAQ } from "@/components/FAQSection";
import FeaturedProductsSection from "@/components/featuredProducts";
import HomeCategorySlider from "@/components/HomeCategorySlider";
import NewArrivalsSection, { Product } from "@/components/NewArrivals";
import ReviewSection, { Review } from "@/components/ReviewSection";
import { ServiceHighlights } from "@/components/ServiceHighlights";
import TrendingOffersSection, { Offer } from "@/components/TrendingOffersSection";

const page = async () => {

  const mockFAQs: FAQ[] = [
    {
      id: "1",
      question: "How long does delivery take inside Bangladesh?",
      answer:
        "Delivery time usually takes 1–3 working days in Dhaka and 2–5 working days outside Dhaka. Delivery time may vary depending on location and courier service.",
      category: "orders",
      helpful: 42,
      notHelpful: 3,
    },
    {
      id: "2",
      question: "What is your return and refund policy?",
      answer:
        "We accept returns only if the product is damaged, incorrect, or missing items. Please contact us within 24 hours of receiving your order with an unboxing video. Refunds (if approved) are processed within 3–7 working days.",
      category: "returns",
      helpful: 38,
      notHelpful: 5,
    },
    {
      id: "3",
      question: "Do you provide Cash on Delivery (COD)?",
      answer:
        "Yes, we provide Cash on Delivery in selected areas. COD availability depends on your location and courier service. You can check COD option during checkout.",
      category: "payments",
      helpful: 25,
      notHelpful: 2,
    },
    {
      id: "4",
      question: "How can I track my order?",
      answer:
        "After your order is confirmed, we will provide tracking details through SMS or WhatsApp. You can also contact our support team with your order number to get the latest update.",
      category: "orders",
      helpful: 31,
      notHelpful: 1,
    },
    {
      id: "5",
      question: "Are your products 100% authentic?",
      answer:
        "Yes, we ensure all our products are 100% authentic and sourced from trusted suppliers. If you face any issue, contact us immediately with proper proof (unboxing video required).",
      category: "products",
      helpful: 28,
      notHelpful: 0,
    },
    {
      id: "6",
      question: "How can I place an order?",
      answer:
        "Simply choose your product, click “Add to Cart”, then proceed to checkout. Fill in your delivery details and confirm your order. If you need help, you can also order via WhatsApp.",
      category: "orders",
      helpful: 19,
      notHelpful: 1,
    },
  ];


  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content with 90% width */}
      <main className="container mx-auto">
        <section className="pt-8 md:pt-6 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Carousel />
          </div>
        </section>
        <ServiceHighlights />
        <HomeCategorySlider />
        <NewArrivalsSection />
        <TrendingOffersSection />
        <FeaturedProductsSection />
        <ReviewSection />
        <FAQSection faqs={mockFAQs} />
      </main>
    </div>
  );
};

export default page;
