import type { Metadata, Viewport } from 'next';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import './globals.css';
import { Header } from '@/components/shell/Header';
import { StickyCta } from '@/components/shell/HeaderClient';
import { RotaIA } from '@/components/consultoria/RotaIA';
import { Footer } from '@/components/shell/Footer';
import { SITE } from '@/config/site';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#16112C', colorScheme: 'dark' };

export const metadata: Metadata = {
  title: { default: `${SITE.name} · Método ROTA`, template: `%s · ${SITE.name}` },
  description: SITE.purpose,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-sun focus:px-3 focus:py-2 focus:text-night">Pular para o conteúdo</a>
        <Header />
        <main id="conteudo">{children}</main>
        <Footer />
        <StickyCta />
        <RotaIA />
      </body>
    </html>
  );
}
