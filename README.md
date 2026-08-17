# RAMON R — Landing Page

LP de captura para o grupo do Telegram. Layout de coluna de celular (480px)
centralizada em qualquer tela — não vira desktop.

Adaptada da base do projeto `lp-barbosa` (mesma estrutura, CSS e JS).

## Identidade

Verde, um tom só em toda a página — preenchimento e texto usam o mesmo valor:

| Token       | Valor     | Onde                                        |
|-------------|-----------|---------------------------------------------|
| `--gold`    | `#00c853` | CTAs, ticker, destaques, dots, bordas do VIP |
| `--gold-hv` | `#12e066` | hover dos botões                            |
| `--ink`     | `#04150c` | texto **sobre** o verde                     |

(O nome `--gold` ficou do layout original — é só o nome do token.)

O verde é vivo o bastante para ler como texto sobre o preto (8,6:1); por isso
o que vai em cima dele é texto **escuro**, não branco (8,7:1). Trocar `--ink`
para branco quebra o contraste — não faça.

**Única exceção à regra de um tom só:** as casas da roleta animada. Ali as
cores são do objeto, não da marca — vermelho `#d32036`, preto e um verde mais
fechado (`#0d5c33`) no zero, para não competir com os CTAs. Pintar a casa
"vermelha" de verde faria a peça deixar de parecer uma roleta.

## Arquivos

```
index.html          página
styles.css          estilos
script.js           roleta animada, contadores, barra fixa, GTM, UTMs
assets/
  hero-ramon.jpg          1080x2077  hero (desktop/retina)
  hero-ramon-mobile.jpg    750x1442  hero (mobile) — também é o fundo desfocado
  og-ramon.jpg            1200x630   preview de compartilhamento
  ramon-vip.jpg           1080x720   textura de fundo da seção VIP
08A32EB4-...201_a.heic   original do hero (estádio, jaqueta verde)
IMG_2828.heic            original do og: e da faixa do VIP (rooftop)
IMG_3094.heic            não usado — a jaqueta vermelha briga com o verde
```

As imagens foram geradas dos `.heic` com `sips`. Para refazer o hero com
outro enquadramento, é só ajustar o recorte:

```bash
SRC=08A32EB4-86E3-4535-8F35-4008C94DBC6D_1_201_a.heic
sips -s format jpeg --cropOffset 1500 760 -c 2500 1300 "$SRC" --out hero_raw.jpg
sips -s formatOptions 82 -z 2077 1080 hero_raw.jpg --out assets/hero-ramon.jpg
sips -s formatOptions 78 -z 1442  750 hero_raw.jpg --out assets/hero-ramon-mobile.jpg
```

(`--cropOffset` é `offsetY offsetX`; `-c` é `altura largura`. O original é
3024x4032.)

O recorte é `1300x2500` (proporção 0,52), deliberadamente perto da proporção
da coluna do hero (~0,46) para o CSS quase não cortar mais nada. Ele joga o
Ramon para a direita e deixa o gramado livre à esquerda, que é exatamente
onde caem o selo, o `<h1>` e o CTA.

O `offsetY` é o que controla a altura dele no quadro: quanto maior, mais alto
ele sobe (corta arquibancada do topo). Hoje está em `1500`, com o rosto por
volta de 24% da altura. Se for trocar a foto, mire nesse mesmo enquadramento.

Não adianta mexer em `object-position` no eixo Y para isso: como a imagem é
mais larga que a coluna, o `object-fit: cover` corta só na horizontal, e o
valor de Y fica sem efeito. A altura se ajusta no recorte, não no CSS.

### Cache das imagens

Os assets são referenciados com `?v=N` (`hero-ramon.jpg?v=2`). **Ao trocar uma
imagem mantendo o nome do arquivo, suba o número** — no `index.html` (`img`,
`srcset`, `preload`, `og:image`) e no `styles.css` (`.bg` e `.vip-bg`).

Sem isso o navegador serve a imagem velha e parece que a troca não pegou.
Acontece até em `file://` — foi exatamente o que deu no Safari na primeira
troca de foto do hero.

**Use `-z altura largura` (minúsculo), não `-Z`.** O `-Z` preserva a proporção
a partir da maior dimensão e devolve larguras quebradas (973px, 676px) que não
batem com os descritores `1080w`/`750w` do `srcset` no `index.html`.

## Antes de publicar — checklist

- [x] **Telegram** — `https://t.me/+yNgZNkxqG9c3Yzkx` já está nos 5 CTAs
      (hero, VIP, CTA final, barra fixa, rodapé).
- [ ] **GTM** — trocar `GTM-XXXXXXX` pelo container do Ramon e **descomentar**
      os dois blocos no `index.html` (o do `<head>` e o `<noscript>` do `<body>`).
      Sem isso não há rastreio.
- [ ] **Instagram** — link comentado no rodapé; descomentar com o @ real.
- [ ] **Nº de membros** — a seção "em números" está sem contagem de propósito
      (não inventei número). Quando tiver o real, trocar a célula marcada por:
      ```html
      <div class="num"><b data-count="6700">0</b><span>membros no Telegram</span></div>
      ```
      O contador anima sozinho ao entrar na tela.
- [ ] **og:url** — adicionar quando souber o domínio final.

## Nicho

O texto herdou o vertical da base (roleta / transmissão ao vivo): seção da
roleta animada, "leitura da mesa", "gestão de banca" e o aviso legal de jogo.
Se o Ramon trabalha com outra coisa, o que muda é:

- `index.html` → seção `.reel-sec` (a roleta), passos 01–03, FAQ e o bloco `.legal`
- `script.js` → o IIFE `roleta()` pode sair inteiro

O resto (hero, VIP, CTA, tracking) é agnóstico.

## Rodar local

```bash
python3 -m http.server 8933
# http://localhost:8933
```

## Rastreio já embutido (`script.js`)

Eventos empurrados no `dataLayer`:

- `cta_click` — com `cta_local`, `cta_destino`, `cta_texto`, `cta_url`
- `scroll_depth` — marcos de 25 / 50 / 75 / 100%

UTMs da URL de entrada são propagadas para os links externos, **menos** os de
`t.me` (link de convite do Telegram não aceita query string).

## Legal

Rodapé traz +18, aviso de risco e canais de ajuda (Jogadores Anônimos, CVV 188).
Manter — é exigência das principais plataformas de anúncio para esse vertical.
