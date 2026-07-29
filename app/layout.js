import "./globals.css";
import AuthGate from "@/components/AuthGate";
import Nav from "@/components/Nav";

export const metadata = {
  title: "Cloth Ledger — Daily Book",
  description: "Track daily income, expenses, and credit customers.",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#3D6B63",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-paper min-h-screen">
        <AuthGate>
          <Nav />
          <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
        </AuthGate>
      </body>
    </html>
  );
}
