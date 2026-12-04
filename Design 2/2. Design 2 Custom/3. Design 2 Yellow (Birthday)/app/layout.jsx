import './globals.css';

export const metadata = {
  title: 'Yellow Birthday — untuk Naya dari Ken',
  description: 'Kejutan ulang tahun Yellow dari Ken untuk Naya.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
