# LP Floresta Modelo

Landing page da Floresta Modelo (visita guiada ao polo de mogno africano), em HTML, CSS e JavaScript puros, sem dependências.

## Estrutura

```
index.html                     Página (7 dobras + rodapé)
css/styles.css                 Estilos (mobile-first)
js/config.js                   ← ÚNICO lugar para IDs, vídeo e endpoint do formulário
js/main.js                     Comportamento: vídeo, CTA fixo, UTMs, formulário, rastreamento
assets/img/                    Fotos (WebP + JPG) e logo (SVG)
assets/og/                     Imagem de compartilhamento 1200×630
assets/icons/                  Favicon e ícone para celular (a partir do logo IBF)
politica-de-privacidade.html   Placeholder
termos.html                    Placeholder
.nojekyll                      Faz o GitHub Pages servir os arquivos como estão
```

## O que preencher

| Onde | O quê |
|---|---|
| `js/config.js` | `gtmId` ou `ga4Id`, `metaPixelId`, `videoEmbedUrl`, `formEndpoint`, `maxVisitors`, `whatsappNumber`, `whatsappMessage` |
| `index.html` → `<head>` | `description`, `canonical`, tags `og:*` e `twitter:*` (tudo entre colchetes) |
| `index.html` → cabeçalho e rodapé | Telefone (43) 9100-7361 já preenchido; e-mail pendente no rodapé |
| `index.html` → Dobra 1 | Capa do vídeo; chamada de contato (comentada, opcional) |
| `index.html` → Dobras 3 a 5 | Dados da visita, fotos e profissionais (tudo marcado com `[ ]`) |
| `index.html` → rodapé | Razão social, CNPJ, endereço, contatos |
| `politica-de-privacidade.html`, `termos.html` | Textos aprovados pelo jurídico |

Com o `formEndpoint` vazio, o formulário funciona em **modo de teste**: valida e mostra a mensagem de sucesso, mas não envia dados.

## Eventos de rastreamento

Enviados ao `dataLayer` (e ao Meta Pixel, quando configurado):

- `cta_click` (com `cta` e `secao`)
- `video_play`
- `phone_click` (Pixel: `Contact`)
- `whatsapp_click`, nos botões de agendamento (Pixel: `Contact`)
- `lead`, no envio com sucesso (Pixel: `Lead`)

O formulário leva campos ocultos com `utm_*`, `ad_id`, `gclid`, `fbclid`, a URL da página e o referrer.

## Publicação

**GitHub Pages:** Settings → Pages → Source: *Deploy from a branch* → branch `main`, pasta `/ (root)`. A página fica em `https://<usuario>.github.io/<repositorio>/`.

**Dentro do site existente:** copie a pasta inteira para uma subpasta (ex.: `/floresta-modelo/`). Todos os caminhos são relativos.

**Domínio próprio no Pages:** Settings → Pages → Custom domain, e um registro CNAME no DNS apontando para `<usuario>.github.io`.
