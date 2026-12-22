import Script from 'next/script';
import './globals.css';

const site = 'https://face-recognition-frontend-rho.vercel.app';
export const metadata = {
  metadataBase: new URL(site),
  title: 'Face Recognition | Presença com clareza',
  description: 'Gestão de presença local, operação supervisionada e alternativa manual.',
  alternates: { canonical: '/' },
  openGraph: { images: [{ url: '/face_recognition_logo_claro.png', alt: 'Face Recognition' }], type: 'website', locale: 'pt_BR', url: '/', siteName: 'Face Recognition', title: 'Face Recognition | Presença com clareza', description: 'Gestão de presença local, operação supervisionada e alternativa manual.' },
  icons: { apple: [{ url: '/face_recognition_logo_claro.png', type: 'image/png' }], icon: [
    { url: '/face_recognition_logo_claro.png', type: 'image/png', media: '(prefers-color-scheme: light)' },
    { url: '/face_recognition_logo_escuro.png', type: 'image/png', media: '(prefers-color-scheme: dark)' }
  ] },
  twitter: { card: 'summary', images: ['/face_recognition_logo_claro.png'] },
  robots: { index: true, follow: true },
};
export const viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f3f1ec' }, { media: '(prefers-color-scheme: dark)', color: '#222631' }] };
export default function RootLayout({ children }) {
  return <html lang="pt-BR"><body>{children}<Script src="/config.js" strategy="beforeInteractive" /><Script src="/app.js" strategy="afterInteractive" /></body></html>;
}
