"use client";
import { useEffect, useState, type ReactNode } from "react";

// true once the window load event has fired (the hero photo, the page's LCP, is in by then)
export function useLoaded() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (document.readyState === "complete") return setLoaded(true);
    const on = () => setLoaded(true);
    addEventListener("load", on);
    return () => removeEventListener("load", on);
  }, []);
  return loaded;
}

// Renders its photo only after window load. For photos just below the fold: their lazy imgs would start at once
// (Chrome lazy-loads up to 2500px ahead on slow networks) and share the bandwidth with the hero photo. The parent
// keeps the box (aspect-ratio + background), so nothing shifts when the photo arrives.
export default function AfterLoad({ children }: { children: ReactNode }) {
  return useLoaded() ? children : null;
}
