import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { DemoSwitcher } from "@/components/demo-switcher";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Family Development",
    template: "%s | Family Development",
  },
  description:
    "Marriage process, counselling and bereavement support from the Family Development Department.",
};

export const viewport: Viewport = {
  themeColor: "#f5f7fb",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${poppins.variable} antialiased`}>
      <body>
        {children}
        <DemoSwitcher />
      </body>
    </html>
  );
}
