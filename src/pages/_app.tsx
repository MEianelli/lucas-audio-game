import { globalStyles } from "@/styles/stitches.config";
import type { AppProps } from "next/app";
import "@/styles/fonts.css";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { RouteProgress } from "@/components/custom/Misc/RouteProgress";
import { CookieBanner } from "@/components/custom/Misc/CookieBanner";

function MyApp({ Component, pageProps }: AppProps) {
  globalStyles();

  const router = useRouter();
  const [pageLoading, setPageLoading] = useState(false);

  useEffect(() => {
    // Only show the bar if navigation takes a moment, so fast ones don't flicker.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleStart = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setPageLoading(true), 120);
    };
    const handleComplete = () => {
      clearTimeout(timer);
      setPageLoading(false);
    };

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleComplete);
    router.events.on("routeChangeError", handleComplete);

    return () => {
      clearTimeout(timer);
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleComplete);
      router.events.off("routeChangeError", handleComplete);
    };
    //eslint-disable-next-line
  }, []);

  // Keep the current page on screen while the next one loads (no full-screen swap).
  return (
    <>
      {pageLoading && <RouteProgress />}
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Component {...pageProps} />
      <CookieBanner />
    </>
  );
}

export default MyApp;
