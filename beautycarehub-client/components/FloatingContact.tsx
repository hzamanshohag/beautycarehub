"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Phone, X } from "lucide-react";
import { FaWhatsapp, FaFacebookMessenger } from "react-icons/fa";

export default function FloatingContact() {
  const [open, setOpen] = useState(false);

  // ✅ Avatar slider state
  const avatars = [
    "https://i.ibb.co.com/Y7jcyQrV/young-business-girl-using-her-computer.jpg",
    "https://i.ibb.co.com/HSNwQv9/customer-service-handsome-young-guy-office-suit-with-laptop-headset-smiling-happily.jpg",
  ];

  const [currentAvatar, setCurrentAvatar] = useState(0);

  // ✅ Auto change avatar every 2s when closed
  useEffect(() => {
    if (open) return;

    const interval = setInterval(() => {
      setCurrentAvatar((prev) => (prev + 1) % avatars.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [open, avatars.length]);

  return (
    <div className="fixed right-5 bottom-10 md:bottom-20 lg:bottom-30 z-999">
      {/* Buttons */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center gap-3"
          >
            {/* Messenger */}
            <a href="https://www.facebook.com/beautycarehubbd" target="_blank">
              <Button
                size="icon"
                className="h-14 w-14 rounded-full bg-[#1877F2] hover:bg-[#1877F2]/90 shadow-md"
                onClick={() => alert("Messenger Clicked")}
              >
                <FaFacebookMessenger className="h-7 w-7 text-white" />
              </Button>
            </a>

            {/* WhatsApp */}
            <a href="https://wa.me/8801612566040" target="_blank">
              <Button
                size="icon"
                className="h-14 w-14 rounded-full bg-[#25D366] hover:bg-[#25D366]/90 shadow-md"
              >
                <FaWhatsapp className="h-7 w-7 text-white" />
              </Button>
            </a>

            {/* Call */}
            <a href="tel:+8801612566040">
              <Button
                size="icon"
                className="h-14 w-14 rounded-full bg-[#00C853] hover:bg-[#00C853]/90 shadow-md"
              >
                <Phone className="h-6 w-6 text-white" />
              </Button>
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <div className="mt-3 flex justify-center">
        <Button
          size="icon"
          className="h-14 w-14 rounded-full bg-[#1877F2] hover:bg-[#1877F2]/90 shadow-md relative"
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <X className="h-6 w-6 text-white" />
          ) : (
            <div>
              <span className="absolute -top-1 -right-1 z-50 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white animate-ping"></span>

              <div className="relative h-14 w-14 rounded-full overflow-hidden">
                {/* Avatar */}
                <Image
                  src={avatars[currentAvatar]}
                  alt="Support"
                  fill
                  className="object-cover porda-no-filter"
                />
                <span />
              </div>
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}
