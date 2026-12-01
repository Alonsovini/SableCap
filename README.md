# SABLE CAB

Site da SABLE CAB. Monorepo com pnpm workspaces.

```
apps/web        Next.js 15 (App Router, React 19, TypeScript, Tailwind 4)
packages/db     Drizzle ORM + Postgres: schema, catálogo de mídia, seed e upload
media/          Arquivos originais (previews .mp4, posters .jpg, fotos .webp, logos)
assets/         Capa (hero.jpg) e logos da faixa de marcas
brand/logo/     Variações do logo (em aprovação)
index.html      Site estático antigo, mantido na main até a aprovação
```

## Rodar local

```bash
pnpm install
pnpm dev          # http://localhost:3000 (liga apps/web/public/media à pasta media/)
```

Sem `DATABASE_URL`, o site lê `packages/db/data/catalog.json`. Assim ele roda sem banco.

## Mídia e formatos

`pnpm catalog` lê cada arquivo de `media/`: roda o ffprobe nos vídeos, mede as imagens e consulta o oEmbed do Vimeo.
Depois grava `width`, `height` e `aspect` (`9:16`, `16:9`, `2:3`...) no catálogo. Os cartões, previews e filmes usam
esse `aspect` como `aspect-ratio`; nenhum formato é forçado.

Formatos medidos: previews e filmes de Oxxo, Prêmio Grande Otelo e Casamento em **16:9**; todos os outros em **9:16**.
Fotos em 2:3 e 3:2.

## Filmes completos

Os filmes ficam em `media/films/` (H.264, lado menor 1080 px, até 30 fps), e cada projeto pode ter mais de um.
Para converter de novo a partir dos originais:

```bash
pnpm films:import "C:\caminho\Trabalhos Alonso"   # converte só o que falta
pnpm catalog && pnpm db:seed && pnpm db:export
```

A lista que liga cada arquivo ao projeto, com título e crédito, está em `packages/db/scripts/films.ts`.

## Banco local

`pnpm db:local` sobe um Postgres local (servidor oficial, via embedded-postgres) em `localhost:5433`.
Use `DATABASE_URL=postgres://postgres:sablecab@localhost:5433/sablecab` no `.env`.

O site lê do banco quando há `DATABASE_URL`. Sem ele, como na Vercel hoje, lê `packages/db/data/catalog.json`,
que é o export do banco gerado por `pnpm db:export`. Por isso, depois de mudar o banco, rode o export e faça o commit.

## Banco (Postgres gerenciado: Neon ou Supabase)

1. Copie `.env.example` para `.env` e preencha `DATABASE_URL`.
2. `pnpm db:generate && pnpm db:migrate` cria as tabelas `markets`, `projects`, `media`, `photo_categories` e `photos`.
3. `pnpm db:seed` grava o catálogo no banco. Pode rodar de novo, porque ele atualiza o que já existe.

O banco guarda só dados. Os arquivos ficam no armazenamento de objetos, e os filmes completos no Vimeo.

## Armazenamento de objetos (Supabase Storage ou Cloudflare R2)

1. Preencha `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID` e `S3_SECRET_ACCESS_KEY` no `.env`.
2. `pnpm media:upload` envia `media/` para o bucket e pula o que já está lá.
3. Defina `NEXT_PUBLIC_MEDIA_BASE_URL` com a URL pública do bucket.

## Deploy (Vercel)

- Root directory: `apps/web`. A Vercel detecta o pnpm workspace.
- Sem bucket: o build copia `media/` (incluindo os filmes, ~640 MB) para `public/media`. O limite da Vercel é 1 GB de arquivos estáticos por build. Ao passar disso, use um bucket ou o Vercel Blob e defina `NEXT_PUBLIC_MEDIA_BASE_URL`.
- Variáveis: `DATABASE_URL`, `NEXT_PUBLIC_MEDIA_BASE_URL` e, quando existirem, `NEXT_PUBLIC_CONTACT_WHATSAPP` e `NEXT_PUBLIC_CONTACT_EMAIL`.

## Design e motion

- Tipografia: **Italiana** (display, conversa com o logo) e **Host Grotesk** (texto e interface).
- Paleta: espresso `#110b08`, umber `#1a110c`, glow `#b07a4c`, areia `#e8d5c4`, mute `#a39080`, off-white `#EEEDEA`.
- **GSAP + ScrollTrigger** com **Lenis**: capa com carrossel de vídeos (cortina + zoom-out) que, ao rolar, fica presa e encolhe até um quadro no formato do vídeo, painéis de mercado empilhados (sticky) e frases que acendem no scroll.
- **Motion**: entradas, texto revelado por palavra, menu em tela cheia, contadores e galeria com arrastar.
- **three.js** (@react-three/fiber): poeira de luz na capa, carregada sob demanda e mais leve no celular.
- Padrões inspirados em reactbits.dev (Split Text, Logo Loop), com implementação própria e sem código copiado.
- Com "reduzir movimento" ligado no sistema, as animações continuam; saem só o scroll com inércia, o tremor do grão e a poeira 3D. O carrossel tem botão de pausa e a faixa de marcas pausa com o mouse.
