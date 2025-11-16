import { useEffect, useState } from "react";
import MobileSubmit from "./MobileSubmit";
import DisplayView from "./DisplayView";

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Detect if device is mobile based on screen width and user agent
    const checkMobile = () => {
      const isMobileWidth = window.innerWidth < 768;
      const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );
      setIsMobile(isMobileWidth || isMobileUA);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Show mobile submission form for mobile devices
  if (isMobile) {
    return <MobileSubmit />;
  }

  // Show display view with QR code and questions for desktop/projection
  return <DisplayView />;
}
