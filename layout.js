import "./globals.css";

export const metadata = {
  title: "ResearchHub",
  description: "Connect students with research supervisors",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
