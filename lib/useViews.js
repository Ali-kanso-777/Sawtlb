"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const HOME = { name: "home", id: "" };

function readAddress() {
  try {
    const [, name, id] = window.location.hash.split("/");
    return name ? { name, id: decodeURIComponent(id || "") } : HOME;
  } catch {
    return HOME;
  }
}

// Keeps track of which screen is open, and makes the phone's Back button work.
export function useViews() {
  const [view, setView] = useState(HOME);
  const depth = useRef(0);

  useEffect(() => {
    setView(readAddress());
    const onChange = (event) => {
      depth.current = event.state?.depth || 0;
      setView(readAddress());
    };
    window.addEventListener("popstate", onChange);
    return () => window.removeEventListener("popstate", onChange);
  }, []);

  const navigate = useCallback((name, id = "") => {
    setView({ name, id });
    window.scrollTo(0, 0);
    try {
      const address = `#/${name}${id ? `/${encodeURIComponent(id)}` : ""}`;
      window.history.pushState({ depth: depth.current + 1 }, "", address);
      depth.current += 1;
    } catch {
      // Some embedded previews block address changes; screens still switch.
    }
  }, []);

  const goBack = useCallback(() => {
    if (depth.current > 0) window.history.back();
    else navigate("home");
  }, [navigate]);

  return { view, navigate, goBack };
}
