import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

// Load warm serif font for headings and diary titles
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

// Load clean sans-serif font for body text and buttons
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "My Personal Life Dashboard",
  description: "A private digital diary, task manager, notes and stories app.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="antialiased text-ink">{children}</body>
    </html>
  );
}
