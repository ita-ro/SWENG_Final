"use client";
import Link from "next/link";
import Image from "next/image";
import { imageKitLoader } from "@/utils/imageKitLoader";
import { FaEnvelope, FaFacebookSquare, FaInstagram, FaMapMarkerAlt } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className={`w-full bg-footer transition-all duration-300`}>
      <div className="px-6 py-10 mx-auto max-w-7xl">

        <div className="flex flex-col items-start justify-between gap-10 md:flex-row">

          <div className="flex flex-col gap-1">
            <Link href="/" className="block leading-none">
              <Image
                src="/popshackLogoPink-cropped.svg"
                loader={imageKitLoader}
                alt="Popshack Logo"
                loading="eager"
                width={240}
                height={60}
                style={{ height: "auto" }}
                className="transition-opacity hover:opacity-80"
              />
            </Link>
            <p className="-mt-1 font-serif text-sm text-footer-text/80">HOUSING YOUR FAVORITE POP CULTURE COLLECTIBLES</p>
            <div className="flex items-start gap-2 mt-5">
              <FaMapMarkerAlt className="text-footer-text/60 mt-0.5 shrink-0" size={14} />
              <p className="text-sm font-medium text-footer-text/60">
                2nd Floor North Wing, SM City Iloilo, Mandurriao, Iloilo City, Philippines
              </p>
            </div>
          </div>


          <div className="flex gap-16">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1 mt-1">
                <div className="flex items-center gap-3 mt-1">
                  <Link href="mailto:popshackiloilo@gmail.com">
                    <FaEnvelope className="transition-opacity text-footer-text hover:opacity-70" size={26} />
                  </Link>
                  <Link href="https://facebook.com/popshackph" target="_blank">
                    <FaFacebookSquare className="transition-opacity text-footer-text hover:opacity-70" size={26} />
                  </Link>
                  <Link href="https://instagram.com/popshack.ph" target="_blank">
                    <FaInstagram className="transition-opacity text-footer-text hover:opacity-70" size={26} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        
        <hr className="my-6 border-footer-text/20" />
        <div className="flex flex-col items-center justify-between gap-2 md:flex-row">
          <p className="text-sm text-footer-text/60">
            © {new Date().getFullYear()} Popshack. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/terms-of-service" className="text-sm transition-colors text-footer-text/60 hover:text-footer-text">Terms of Service</Link>
            <Link href="/privacy-policy" className="text-sm transition-colors text-footer-text/60 hover:text-footer-text">Privacy Policy</Link>
            <Link href="/refund-policy" className="text-sm transition-colors text-footer-text/60 hover:text-footer-text">Refund Policy</Link>
            <Link href="/contact" className="text-sm transition-colors text-footer-text/60 hover:text-footer-text">FAQs</Link>
            <Link href="/shipping-info" className="text-sm transition-colors text-footer-text/60 hover:text-footer-text">Shipping Info</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
