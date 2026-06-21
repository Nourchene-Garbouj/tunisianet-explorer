import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tunisianet Explorer",
  description: "Recherchez et explorez les produits de Tunisianet.com.tn",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="min-h-screen text-gray-800 antialiased">{children}</body>
    </html>
  );
}
