import type { Metadata } from "next";
import { Orbitron, Poppins } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/src/providers/app-providers";
import { MainNavigation } from "@/src/widgets/main_navigation";

const orbitron = Orbitron({ subsets: ["latin"], variable: "--font-orbitron" });
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-poppins" });

export const metadata: Metadata = {
  title: "NeuroXava",
  description: "AI emotion wellness companion"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${orbitron.variable} ${poppins.variable}`}>
        <AppProviders>
          <main className="app-shell">{children}</main>
          <MainNavigation />
        </AppProviders>
      </body>
    </html>
  );
}
