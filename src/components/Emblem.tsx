import type { AlgorithmId } from "../lib/ciphers";

/** Hand-drawn cryptographic emblems — one per algorithm. */
export default function Emblem({ id, size = 26, className }: { id: AlgorithmId; size?: number; className?: string }) {
  const p = { className, width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  switch (id) {
    case "caesar":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" strokeOpacity=".45" />
          <circle cx="12" cy="12" r="5.2" />
          <path d="M12 3v3.2M21 12h-3.2M12 21v-3.2M3 12h3.2" strokeOpacity=".45" />
          <path d="M14.6 9.4 17 7" />
          <path d="M16.2 6.4 17.4 7.6" />
        </svg>
      );
    case "vigenere":
      return (
        <svg {...p}>
          <rect x="3" y="4" width="18" height="16" rx="2" strokeOpacity=".4" />
          <path d="M3 8h18M3 12h18M3 16h18" strokeOpacity=".35" />
          <path d="M7 4v16" strokeOpacity=".35" />
          <rect x="7" y="8" width="4" height="4" fill="currentColor" stroke="none" opacity=".85" />
          <rect x="13" y="12" width="4" height="4" fill="currentColor" stroke="none" opacity=".5" />
        </svg>
      );
    case "playfair":
      return (
        <svg {...p}>
          <rect x="3" y="3" width="18" height="18" rx="2.5" strokeOpacity=".4" />
          <path d="M8.4 3v18M13.8 3v18M3 8.4h18M3 13.8h18" strokeOpacity=".3" />
          <circle cx="5.7" cy="5.7" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="16.5" cy="16.5" r="1.4" fill="currentColor" stroke="none" />
          <path d="M5.7 5.7 16.5 16.5" strokeDasharray="2 2" />
        </svg>
      );
    case "railfence":
      return (
        <svg {...p}>
          <path d="M2 6h20M2 12h20M2 18h20" strokeOpacity=".25" />
          <path d="M2 6 7 12 12 6 17 12 22 6" />
          <path d="M2 18 7 12 12 18 17 12 22 18" strokeOpacity=".55" />
          <circle cx="7" cy="12" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="17" cy="12" r="1.3" fill="currentColor" stroke="none" />
        </svg>
      );
    case "hill":
      return (
        <svg {...p}>
          <path d="M7 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h2M17 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-2" />
          <circle cx="9.4" cy="9" r="1.25" fill="currentColor" stroke="none" />
          <circle cx="14.6" cy="9" r="1.25" fill="currentColor" stroke="none" opacity=".6" />
          <circle cx="9.4" cy="15" r="1.25" fill="currentColor" stroke="none" opacity=".6" />
          <circle cx="14.6" cy="15" r="1.25" fill="currentColor" stroke="none" />
          <path d="M9.4 9h5.2M9.4 15h5.2" strokeOpacity=".25" />
        </svg>
      );
    case "otp":
      return (
        <svg {...p}>
          <rect x="3.5" y="2.8" width="17" height="18.4" rx="2" strokeOpacity=".45" />
          <path d="M6.6 6.4h2.2M10.4 6.4h2.2M14.2 6.4h2.2M6.6 9.6h2.2M14.2 9.6h2.2M6.6 12.8h2.2M14.2 12.8h2.2M6.6 17.8h2.2M14.2 17.8h2.2" strokeOpacity=".5" />
          <circle cx="12" cy="14.6" r="3" />
          <path d="M10.9 14.6h2.2M12 13.5v2.2" strokeWidth="1.2" />
        </svg>
      );
    case "aes":
      return (
        <svg {...p}>
          <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="2.4" strokeOpacity=".4" />
          <path d="M7.3 2.6v18.8M12 2.6v18.8M16.7 2.6v18.8M2.6 7.3h18.8M2.6 12h18.8M2.6 16.7h18.8" strokeOpacity=".26" />
          <rect x="8.1" y="8.1" width="3.8" height="3.8" fill="currentColor" stroke="none" opacity=".9" />
          <rect x="12.1" y="12.1" width="3.8" height="3.8" fill="currentColor" stroke="none" opacity=".55" />
          <rect x="4.1" y="16.1" width="3.8" height="3.8" fill="currentColor" stroke="none" opacity=".3" />
        </svg>
      );
    case "rsa":
      return (
        <svg {...p}>
          <circle cx="8.4" cy="8.4" r="3.4" strokeOpacity=".85" />
          <path d="M11 11 20 20" />
          <path d="M16.4 16.4l1.7-1.7M18.6 18.6l1.2-1.2" strokeOpacity=".8" />
          <rect x="2.4" y="15.2" width="6.6" height="6.2" rx="1.4" strokeOpacity=".5" />
          <path d="M4.2 15.2v-1.6a1.7 1.7 0 0 1 3.4 0v1.6" strokeOpacity=".5" />
        </svg>
      );
    case "sha2":
      return (
        <svg {...p}>
          <path d="M12 2.6 20.4 7v10L12 21.4 3.6 17V7z" strokeOpacity=".45" />
          <path d="M9 8.4 8 15.6M15.6 8.4l-1 7.2M7 10.6h8.4M6.4 13.6h8.4" />
        </svg>
      );
    case "jefferson":
      return (
        <svg {...p}>
          <path d="M5 6.2v11.6M19 6.2v11.6" strokeOpacity=".45" />
          <ellipse cx="12" cy="6.2" rx="7" ry="2.6" />
          <path d="M5 10.1c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" strokeOpacity=".8" />
          <path d="M5 14c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" strokeOpacity=".8" />
          <path d="M5 17.8c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" />
          <path d="M12 3.6V20" strokeOpacity=".35" />
          <circle cx="12" cy="6.2" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}
