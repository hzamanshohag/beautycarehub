"use client"
import { motion } from 'framer-motion';
import { CreditCard, Headphones, Shield, Truck } from 'lucide-react';
export function ServiceHighlights() {
  const services = [
    {
      icon: <Truck className="h-8 w-8" />,
      title: "Free Shipping",
      description: "On orders over $50",
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Secure Payment",
      description: "100% secure transactions",
    },
    {
      icon: <Headphones className="h-8 w-8" />,
      title: "24/7 Support",
      description: "Dedicated support team",
    },
    {
      icon: <CreditCard className="h-8 w-8" />,
      title: "0% EMI Available",
      description: "Easy installment plans",
    },
  ];

  return (
    <section className="py-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {services.map((service, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="flex justify-center mb-4 text-green-600">
              {service.icon}
            </div>
            <h3 className="font-semibold text-lg mb-2">{service.title}</h3>
            <p className="text-gray-600">{service.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
