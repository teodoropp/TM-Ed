/**
 * Service worker da TM-Educa.
 *
 * Duas regras, ambas aprendidas à força:
 *
 * 1. Nada que dependa de sessão entra em cache. Navegação, dados e server
 *    actions vão sempre à rede, para ninguém ver saldos ou faturas antigas.
 *
 * 2. Os ficheiros do Next (/_next/static) também NÃO entram em cache. Em
 *    desenvolvimento o Next regenera-os a cada compilação e um pedaço antigo
 *    guardado aqui põe a aplicação num ciclo de recarregamentos. O cache HTTP
 *    do próprio navegador já trata deles em produção.
 *
 * Fica só o que é verdadeiramente estável: ícones, logótipos, imagens e o
 * manifesto — o suficiente para a aplicação ser instalável.
 */

const VERSAO = "tm-educa-v4";
const CACHE_ESTATICA = `${VERSAO}-estatica`;

const PRECARREGAR = [
  "/icones/icone-192.png",
  "/icones/icone-512.png",
  "/favicon.svg",
  "/manifest.json",
];

/** Em desenvolvimento este worker não faz absolutamente nada. */
function emDesenvolvimento() {
  const h = self.location.hostname;
  return (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "[::1]" ||
    /^192\.168\./.test(h) ||
    /^10\./.test(h) ||
    /^172\.(1[6-9]|2[0-9]|3[01])\./.test(h)
  );
}

self.addEventListener("install", (evento) => {
  if (emDesenvolvimento()) {
    self.skipWaiting();
    return;
  }

  evento.waitUntil(
    caches
      .open(CACHE_ESTATICA)
      .then((cache) => cache.addAll(PRECARREGAR))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((chaves) =>
        Promise.all(
          chaves
            .filter((chave) => emDesenvolvimento() || !chave.startsWith(VERSAO))
            .map((chave) => caches.delete(chave))
        )
      )
      .then(() => (emDesenvolvimento() ? self.registration.unregister() : undefined))
      .then(() => self.clients.claim())
  );
});

/** Só ficheiros nossos, servidos da pasta pública e estáveis no tempo. */
function ehEstatico(url) {
  return (
    url.pathname.startsWith("/icones/") ||
    url.pathname.startsWith("/logo/") ||
    url.pathname.startsWith("/imagens/") ||
    url.pathname === "/favicon.svg" ||
    url.pathname === "/manifest.json"
  );
}

self.addEventListener("fetch", (evento) => {
  if (emDesenvolvimento()) return;

  const pedido = evento.request;
  if (pedido.method !== "GET") return;

  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;

  // Navegação, API, server actions e ficheiros do Next: sempre rede.
  if (pedido.mode === "navigate" || !ehEstatico(url)) return;

  /* Cache primeiro mas sempre a revalidar em segundo plano (stale-while-revalidate):
     a página continua rápida/offline e as imagens actualizadas entram na visita seguinte. */
  evento.respondWith(
    caches.match(pedido).then((emCache) => {
      const daRede = fetch(pedido).then((resposta) => {
        if (resposta && resposta.status === 200 && resposta.type === "basic") {
          const copia = resposta.clone();
          caches
            .open(CACHE_ESTATICA)
            .then((cache) => cache.put(pedido, copia))
            .catch(() => undefined);
        }
        return resposta;
      });

      if (emCache) {
        evento.waitUntil(daRede.catch(() => undefined));
        return emCache;
      }
      return daRede;
    })
  );
});
