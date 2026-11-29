import "./globals.css";

export const metadata = {
  title: "Rizqi — Freelance Vibe Engineer",
  description: "Just Do It. Rizqi's portfolio, presented as a macOS desktop in your browser.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
