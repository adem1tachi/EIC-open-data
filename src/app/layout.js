import { Montserrat, Rajdhani, Tajawal } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";


const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["700", "900"],
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  variable: "--font-technical",
  weight: ["400", "500", "600", "700"],
});

const tajawal = Tajawal({
  subsets: ["arabic"],
  variable: "--font-arabic",
  weight: ["400", "500", "700", "800", "900"],
});

export const metadata = {
  title: "Open Data Hackathon | Cyber-Corporate Edition",
  description: "Advanced management platform for the Open Data Hackathon, featuring a high-tech data-driven aesthetic.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`h-full antialiased dark ${montserrat.variable} ${rajdhani.variable} ${tajawal.variable}`}>
      <body className="min-h-full flex flex-col pt-16 font-tech">
        <div className="binary-overlay">
          {"01".repeat(5000)}
        </div>
        <Navbar />
        <main className="flex-grow relative z-10">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
