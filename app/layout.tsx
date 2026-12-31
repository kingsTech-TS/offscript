import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ThemeWatcher } from "@/components/theme-toggle";
import { MotionProvider } from "@/components/store/motion-provider";
import { ProductsProvider } from "@/components/store/products-provider";
import { getProducts } from "@/lib/catalog";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: { default: "OFFSCRIPT | Statement beanies", template: "%s | OFFSCRIPT" },
  description:
    "Slouchy, striped, studded and stitched beanies for people who never stick to the script.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${archivo.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeWatcher />
        <MotionProvider>
          <ProductsProvider products={await getProducts()}>{children}</ProductsProvider>
        </MotionProvider>
        <Toaster position="bottom-left" />
      </body>
    </html>
  );
}
