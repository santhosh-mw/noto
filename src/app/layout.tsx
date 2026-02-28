import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Noto',
  description: 'Noto is a modern workspace planning app with vibrant boards, tactile notes, and collaborative flow.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
