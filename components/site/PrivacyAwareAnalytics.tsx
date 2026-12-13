"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isReceiptPath } from "@/lib/analytics-policy";

const measurementId = "G-VPP8HQ08RC";

export function PrivacyAwareAnalytics() {
  const pathname = usePathname();
  const isReceipt = !pathname || isReceiptPath(pathname);

  // The normal Stripe return loads a new document, where the tag is never
  // mounted on a receipt. Also disable an already-loaded tag on client navigation.
  useEffect(() => {
    Object.assign(window, { [`ga-disable-${measurementId}`]: isReceipt });
  }, [isReceipt]);

  if (isReceipt) return null;
  return <GoogleAnalytics gaId={measurementId} />;
}
