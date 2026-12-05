"use client";

import type React from "react";
import { useEffect, useState } from "react";
import Header from "../Header";
import { NavBar } from "../Nav";

// Hook para detectar mudanças na viewport
const useViewportHeight = () => {
  const [viewportHeight, setViewportHeight] = useState(0);

  useEffect(() => {
    const updateHeight = () => {
      // Usar visualViewport se disponível, senão usar innerHeight
      const height = window.visualViewport?.height || window.innerHeight;
      setViewportHeight(height);

      // Forçar atualização do CSS custom property
      document.documentElement.style.setProperty("--vh", `${height * 0.01}px`);
    };

    // Definir altura inicial
    updateHeight();

    // Listener para mudanças de orientação e redimensionamento
    window.addEventListener("resize", updateHeight);
    window.addEventListener("orientationchange", updateHeight);

    // Observer para mudanças na viewport (mais preciso para mobile)
    if ("visualViewport" in window) {
      window.visualViewport?.addEventListener("resize", updateHeight);
    }

    // Atualizar periodicamente para garantir que está correto
    const interval = setInterval(updateHeight, 100);

    return () => {
      window.removeEventListener("resize", updateHeight);
      window.removeEventListener("orientationchange", updateHeight);
      if ("visualViewport" in window) {
        window.visualViewport?.removeEventListener("resize", updateHeight);
      }
      clearInterval(interval);
    };
  }, []);

  return viewportHeight;
};

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const viewportHeight = useViewportHeight();
  const headerHeight = 77;
  const navbarHeight = 64;
  const mainHeight =
    viewportHeight > 0
      ? viewportHeight - headerHeight - navbarHeight
      : "calc(100vh - 141px)";

  // Forçar atualização quando a viewport mudar
  useEffect(() => {
    const handleViewportChange = () => {
      // Forçar re-render do componente
      window.dispatchEvent(new Event("resize"));
    };

    if ("visualViewport" in window) {
      window.visualViewport?.addEventListener("resize", handleViewportChange);
    }

    return () => {
      if ("visualViewport" in window) {
        window.visualViewport?.removeEventListener(
          "resize",
          handleViewportChange
        );
      }
    };
  }, []);

  return (
    <div
      className="flex flex-col bg-black overflow-hidden"
      style={{ height: viewportHeight || "100vh" }}
    >
      <Header />

      {/* Main Content - Using dynamic height based on viewport */}
      <main
        className="overflow-y-auto overflow-x-hidden relative"
        style={{
          height: mainHeight,
          WebkitOverflowScrolling: "touch",
          overscrollBehavior: "contain",
        }}
      >
        <div className="h-full">{children}</div>
      </main>

      {/* Bottom Navigation */}
      <NavBar />
    </div>
  );
};

export default AppLayout;
