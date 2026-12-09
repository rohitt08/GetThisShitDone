"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function safeRevoke(url: string | null | undefined): void {
  if (url && url.startsWith("blob:") && typeof URL !== "undefined" && URL.revokeObjectURL) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Manages a single Blob Object URL and automatically revokes the previous URL
 * on replacement, clear, or component unmount.
 */
export function useObjectUrl(initialUrl = "") {
  const [url, setUrlState] = useState(initialUrl);
  const currentRef = useRef(initialUrl);

  const setUrl = useCallback((next: string) => {
    if (currentRef.current && currentRef.current !== next) {
      safeRevoke(currentRef.current);
    }
    currentRef.current = next;
    setUrlState(next);
  }, []);

  const clearUrl = useCallback(() => {
    safeRevoke(currentRef.current);
    currentRef.current = "";
    setUrlState("");
  }, []);

  useEffect(() => {
    return () => {
      safeRevoke(currentRef.current);
      currentRef.current = "";
    };
  }, []);

  return { url, setUrl, clearUrl };
}
