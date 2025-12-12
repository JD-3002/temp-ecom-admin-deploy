"use client";

import { useEffect, useState } from "react";

export function useDetectOS() {
  const [os, setOS] = useState<string>();

  useEffect(() => {
    const userAgent = navigator.userAgent;
    if (/windows/i.test(userAgent)) setOS("Windows");
    else if (/mac/i.test(userAgent)) setOS("MacOS");
    else if (/linux/i.test(userAgent)) setOS("Linux");
    else if (/android/i.test(userAgent)) setOS("Android");
    else if (/iphone|ipad|ipod/i.test(userAgent)) setOS("iOS");
  }, []);

  return os;
}
