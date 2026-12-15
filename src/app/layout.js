import "./globals.css";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/jetbrains-mono";
import Analytics from "./analytics";

export const metadata = {
  metadataBase: new URL("https://adityasawant.dev"),
  title: "Aditya Sawant — Full-stack Engineer",
  description:
    "Aditya Sawant — full-stack software engineer. Design systems to production APIs, with a creative-coding streak.",
  alternates: {
    canonical: "https://adityasawant.dev",
  },
  openGraph: {
    url: "https://adityasawant.dev",
    title: "Aditya Sawant — Full-stack Engineer",
    description: "Design systems to production APIs, with a creative-coding streak.",
    images: [{ url: "/logo_square.webp", width: 400, height: 400, alt: "Aditya Sawant" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@adzzhere",
    creator: "@adzzhere",
  },
};

export const viewport = {
  themeColor: "#131722",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
