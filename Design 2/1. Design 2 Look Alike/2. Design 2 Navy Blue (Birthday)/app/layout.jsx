import './globals.css';

export const metadata = {
  title: 'Navy Blue Birthday — untuk Naya dari Ken',
  description: 'Kejutan ulang tahun Navy Blue dari Ken untuk Naya.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
