import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SKILLORA — Play. Learn. Grow.",
    short_name: "SKILLORA",
    description:
      "Platform simulasi & Hybrid QR Board Game interaktif untuk mengembangkan komunikasi, kolaborasi, kepemimpinan, problem solving, dan kreativitas.",
    start_url: "/board-game/SKL-402",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F3EFFA",
    theme_color: "#7E6AE0",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Virtual Board Game",
        short_name: "Papan",
        url: "/board-game/SKL-402",
      },
      {
        name: "Scan QR Kartu",
        short_name: "Scan QR",
        url: "/board/scan",
      },
      {
        name: "Dashboard Siswa",
        short_name: "Dashboard",
        url: "/dashboard",
      },
    ],
  };
}
