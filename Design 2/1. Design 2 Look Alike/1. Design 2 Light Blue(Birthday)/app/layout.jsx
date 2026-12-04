import './globals.css';

export const metadata = {
  title: 'Light Blue Birthday — untuk Naya dari Ken',
  description: 'Kejutan ulang tahun Light Blue dari Ken untuk Naya.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
