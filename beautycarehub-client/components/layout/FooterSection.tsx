"use client";

import React from "react";
import Link from "next/link";
import {
  Facebook,
  Instagram,
  Youtube,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import Logo from "../Logo";

const FooterSection = () => {
  return (
    <footer className="w-full bg-gray-50 border-t border-gray-200">
      {/* Top Section */}
      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Logo + About */}
          <div>
            <Link
              href="/"
              className="flex items-center gap-2 font-extrabold text-xl tracking-wide"
            >
              <Logo />
              <span className="text-red-600">Beauty Care Hub BD</span>
            </Link>

            <p className="text-sm text-gray-600 mt-4 leading-relaxed">
              Discover authentic skincare, makeup, and beauty care essentials.
              Upgrade your routine with Beauty Care Hub BD.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-base font-bold text-gray-900">Quick Links</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                { name: "Home", href: "/" },
                { name: "All Products", href: "/products" },
                { name: "Contact", href: "/contact" },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-gray-600 hover:text-red-600 transition"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories (Optional but makes footer look complete) */}
          <div>
            <h3 className="text-base font-bold text-gray-900">Categories</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                { name: "Skincare", href: "/products?category=skincare" },
                { name: "Makeup", href: "/products?category=makeup" },
                { name: "Hair Care", href: "/products?category=hair-care" },
                { name: "Body Care", href: "/products?category=body-care" },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-gray-600 hover:text-red-600 transition"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social + Contact */}
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Connect With Us
            </h3>

            {/* Social Icons */}
            <div className="flex gap-3 mt-4">
              <Link
                href="https://www.facebook.com/beautycarehubbd"
                target="_blank"
                className="h-10 w-10 rounded-full border bg-white flex items-center justify-center text-gray-600 hover:bg-red-50 hover:text-red-600 transition"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </Link>

              <Link
                href="https://www.instagram.com/beauty_care_hub_bd?igsh=MXNhc241dGJnM25lZw=="
                target="_blank"
                className="h-10 w-10 rounded-full border bg-white flex items-center justify-center text-gray-600 hover:bg-red-50 hover:text-red-600 transition"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </Link>

              <Link
                href="#"
                target="_blank"
                className="h-10 w-10 rounded-full border bg-white flex items-center justify-center text-gray-600 hover:bg-red-50 hover:text-red-600 transition"
                aria-label="YouTube"
              >
                <Youtube className="h-5 w-5" />
              </Link>
            </div>

            {/* Contact Info */}
            <div className="mt-6 space-y-4 text-sm text-gray-600">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-red-600 flex-shrink-0">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="leading-6 break-words">
                  support@beautycarehubbd.com
                </span>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-red-600 flex-shrink-0">
                  <Phone className="h-4 w-4" />
                </span>
                <a href="tel:+8801612566040">
                  <span className="leading-6 break-words">
                    +880 1612-566040
                  </span>
                </a>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-red-600 flex-shrink-0">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="leading-6 break-words">
                  Islampur, Jamalpur, Bangladesh
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-200">
        <div className="container mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-center gap-3">
          <p className="text-sm text-gray-500 text-center">
            © {new Date().getFullYear()} Beauty Care Hub BD. All rights
            reserved. Design By{" "}
            <Link
              href="https://apitbyte.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-600 font-medium hover:underline"
            >
              Apitbyte
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
