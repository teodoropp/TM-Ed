import type { Metadata, Viewport } from "next";
import "./globals.css";
import { configuracaoSite } from "@/configuracao/site";
import { ProvedorTema } from "@/componentes/layout/provedor-tema";
import { EsquemaEstruturado } from "@/componentes/seo/esquema-estruturado";
import { SplashInicialApp } from "@/componentes/ui/SplashInicialApp";

export const metadata: Metadata = {
  metadataBase: new URL(configuracaoSite.url),
  title: {
    default: `${configuracaoSite.nome} — Acompanhamento Escolar & Explicações em Luanda`,
    template: `%s | ${configuracaoSite.nome}`,
  },
  description:
    "Ecossistema de excelência pedagógica em Angola. Professores rigorosamente selecionados ao domicílio (Luanda) e aulas online interativas. Preçário oficial transparente de 1.ª à 13.ª classe.",
  keywords: [
    "Acompanhamento escolar Angola",
    "Explicações ao domicílio Luanda",
    "Aulas particulares Luanda",
    "TM-Educa",
    "Ensino Primário Angola",
    "I Ciclo Luanda",
    "II Ciclo Luanda",
    "Preparação Exames UAN",
    "Explicador Talatona Kilamba Maianga",
    "Educação Angola",
  ],
  authors: [{ name: "TM-Educa" }],
  creator: "TM-Educa",
  publisher: "TM-Educa",
  alternates: {
    canonical: "./",
  },
  openGraph: {
    type: "website",
    locale: "pt_PT",
    url: configuracaoSite.url,
    siteName: configuracaoSite.nome,
    title: `${configuracaoSite.nome} — Acompanhamento Escolar & Explicações em Luanda`,
    description: configuracaoSite.descricao,
    images: [
      {
        url: "/imagens/identidade_visual.jpg",
        width: 1200,
        height: 630,
        alt: "TM-Educa — Acompanhamento Escolar e Explicações em Luanda",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${configuracaoSite.nome} — Acompanhamento Escolar & Explicações em Luanda`,
    description: configuracaoSite.descricao,
    images: ["/imagens/identidade_visual.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/icones/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "TM-Educa",
    startupImage: ["/icones/icone-512.png"],
  },
};

/**
 * viewportFit "cover" é o que permite usar env(safe-area-inset-*) nas barras
 * do telemóvel; sem isto a barra inferior fica por baixo do indicador do iOS.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#07182E" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-PT" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        <EsquemaEstruturado />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var temaSalvo = localStorage.getItem('tm-educa-tema');
                  if (temaSalvo === 'light') {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light');
                    document.documentElement.style.colorScheme = 'light';
                  } else {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                    document.documentElement.style.colorScheme = 'dark';
                  }
                } catch (e) {
                  document.documentElement.classList.add('dark');
                }
                try {
                  if (!window.__tmSwTratado && 'serviceWorker' in navigator) {
                    window.__tmSwTratado = true;
                    var anfitriao = window.location.hostname;
                    var emDesenvolvimento =
                      anfitriao === 'localhost' ||
                      anfitriao === '127.0.0.1' ||
                      anfitriao === '[::1]' ||
                      /^192\.168\./.test(anfitriao) ||
                      /^10\./.test(anfitriao) ||
                      /^172\.(1[6-9]|2[0-9]|3[01])\./.test(anfitriao);

                    if (emDesenvolvimento) {
                      /* Em desenvolvimento o service worker guarda pedaços de JS que o
                         Next volta a gerar a cada compilação, e o resultado é um ciclo
                         de recarregamentos. Aqui limpa-se tudo e não se regista nada. */
                      navigator.serviceWorker.getRegistrations().then(function(regs) {
                        regs.forEach(function(r) { r.unregister(); });
                      });
                      if ('caches' in window) {
                        caches.keys().then(function(nomes) {
                          nomes.forEach(function(n) { caches.delete(n); });
                        });
                      }
                    } else {
                      window.addEventListener('load', function() {
                        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function() {});
                      });
                    }
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="antialiased selection:bg-[#ff2d75] selection:text-white bg-slate-50 text-slate-900 dark:bg-[#060a12] dark:text-slate-100 flex min-h-screen flex-col font-sans">
        <ProvedorTema>
          <SplashInicialApp />
          {children}
        </ProvedorTema>
      </body>
    </html>
  );
}
