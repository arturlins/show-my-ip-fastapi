# Show My IP

Ferramenta simples e direta para exibir o IP publico da sua maquina. Feita para quem trabalha com VPS, bancos de dados em producao, firewalls ou qualquer servico que exige liberacao de IP para acesso.

Em vez de abrir o terminal e lembrar qual comando usar, voce abre uma pagina e tem a informacao na hora, pronta para copiar.

## Por que existe

Quem gerencia infraestrutura sabe: autorizar IP em security groups, whitelists de banco de dados ou regras de firewall e rotina. O problema e que o IP muda, voce esquece qual e, e precisa de algo rapido. Esse projeto resolve isso sem friccao.

## O que mostra

- IP publico (IPv4)
- Cidade, regiao e pais
- Provedor (ISP) e ASN
- Timezone e offset UTC
- Coordenadas geograficas
- Botao de copiar com um clique

---

## Arquitetura

O projeto segue uma arquitetura **monorepo** com duas partes independentes:

```
show-my-ip-fastapi/
├── backend/          ← API Python (FastAPI)
├── frontend/         ← SPA React (Vite + Tailwind)
├── .gitignore
└── README.md
```

Em **desenvolvimento**, o frontend roda no Vite (porta 5173) com proxy para o backend (porta 8000).
Em **producao**, o FastAPI serve o build estatico do frontend diretamente a partir de `frontend/dist/`.

---

## Stack

| Camada | Tecnologia | Versao |
|--------|-----------|--------|
| Backend | [FastAPI](https://fastapi.tiangolo.com) | >= 0.115 |
| HTTP Client | [httpx](https://www.python-httpx.org) | >= 0.28 |
| Runtime Python | Python | >= 3.12 |
| Package Manager Python | [uv](https://docs.astral.sh/uv/) | — |
| Frontend | [React](https://react.dev) | 19 |
| Bundler | [Vite](https://vite.dev) | 6 |
| CSS | [Tailwind CSS](https://tailwindcss.com) | 4 |
| Animacoes | [Framer Motion](https://www.framer.com/motion/) | 12 |
| Icones | [Lucide React](https://lucide.dev) | — |
| Fonts | [Outfit](https://fonts.google.com/specimen/Outfit) + [JetBrains Mono](https://www.jetbrains.com/lp/mono/) | — |
| Package Manager JS | [Bun](https://bun.sh) (compativel com npm) | — |

---

## APIs externas

### 1. ipapi.co — Geolocalizacao (primaria)

- **URL:** `https://ipapi.co/{ip}/json/`
- **Uso:** Fonte primaria de geodados. Retorna cidade, regiao, pais, ISP, ASN, timezone, coordenadas e offset UTC.
- **Limite:** 1.000 requests/dia no plano gratuito.
- **Chamada no codigo:** funcao `_fetch_geo_ipapi()` em `backend/main.py`

### 2. ip-api.com — Geolocalizacao (fallback)

- **URL:** `http://ip-api.com/json/{ip}`
- **Uso:** Fallback automatico quando a ipapi.co falha ou retorna erro. Retorna os mesmos campos, com mapeamento feito no backend.
- **Limite:** 45 requests/minuto no plano gratuito. Apenas HTTP (sem HTTPS no free tier).
- **Chamada no codigo:** funcao `_fetch_geo_ipapi_com()` em `backend/main.py`

### 3. ipify — IP publico (fallback local)

- **URL:** `https://api.ipify.org?format=json`
- **Uso:** Quando o backend detecta que o IP do request e local (`127.0.0.1`, `::1`), usa essa API para descobrir o IP publico real. Necessario em ambiente de desenvolvimento.
- **Chamada no codigo:** funcao `_fetch_ip_from_ipify()` em `backend/main.py`

---

## Endpoints da API

### `GET /api/ip`

Retorna o IP publico do visitante.

**Response:**
```json
{ "ip": "189.44.72.130" }
```

**Logica:**
1. Tenta extrair o IP dos headers `x-forwarded-for` ou `x-real-ip` (injetados por proxies reversos como Nginx, Cloudflare, Vercel).
2. Se nao encontrar, usa `request.client.host`.
3. Se o IP for local, faz fallback para a API ipify.
4. Se tudo falhar, retorna `"IP nao encontrado"`.

### `GET /api/geo`

Retorna geodados completos do IP do visitante.

**Response:**
```json
{
  "ip": "189.44.72.130",
  "city": "Recife",
  "region": "Pernambuco",
  "country_name": "Brazil",
  "org": "Claro SA",
  "timezone": "America/Recife",
  "latitude": -8.0539,
  "longitude": -34.8811,
  "asn": "AS28573",
  "utc_offset": "-0300"
}
```

**Logica:**
1. Resolve o IP (mesma logica do `/api/ip`).
2. Consulta `ipapi.co` para geodados.
3. Se falhar, faz fallback para `ip-api.com`.
4. Se ambos falharem, retorna apenas `{ "ip": "..." }`.

### `GET /` (producao)

Serve o frontend buildado como arquivos estaticos a partir de `frontend/dist/`. Configurado via `StaticFiles` do FastAPI com `html=True` para suportar SPA routing.

---

## Estrutura de arquivos

### Raiz

| Arquivo | Funcao |
|---------|--------|
| `README.md` | Documentacao do projeto |
| `.gitignore` | Ignora `node_modules/`, `.venv/`, `frontend/dist/`, `__pycache__/`, `.env*`, arquivos de IDE |

### `backend/`

| Arquivo | Funcao |
|---------|--------|
| `main.py` | Arquivo unico do backend. Contem toda a aplicacao FastAPI: endpoints, funcoes de resolucao de IP, chamadas a APIs externas, CORS e servico de arquivos estaticos |
| `pyproject.toml` | Manifesto do projeto Python. Define nome, versao, dependencias (`fastapi[standard]`, `httpx`) e versao minima do Python (3.12) |
| `.python-version` | Trava a versao do Python para o `uv` |
| `uv.lock` | Lockfile do `uv` com versoes exatas de todas as dependencias |

#### Detalhamento de `backend/main.py`

| Funcao/Elemento | Descricao |
|-----------------|-----------|
| `lifespan()` | Context manager que cria um `httpx.AsyncClient` compartilhado no startup e fecha no shutdown. Evita criar conexoes HTTP a cada request |
| `app` | Instancia do FastAPI com docs desabilitadas (`docs_url=None`, `redoc_url=None`) e CORS permissivo para GET |
| `_extract_ip(request)` | Extrai o IP do visitante dos headers `x-forwarded-for`, `x-real-ip` ou `request.client.host`, nessa ordem |
| `_is_local(ip)` | Verifica se o IP e local (`127.0.0.1`, `::1`, `localhost`) |
| `_fetch_ip_from_ipify(http)` | Chama `api.ipify.org` para obter o IP publico quando o request vem de localhost |
| `_fetch_geo_ipapi(http, ip)` | Consulta `ipapi.co` para geodados. Retorna `dict` normalizado ou `None` |
| `_fetch_geo_ipapi_com(http, ip)` | Consulta `ip-api.com` como fallback. Faz parsing do campo `as` para extrair o ASN via regex |
| `_resolve_ip(request)` | Orquestra a resolucao: extrai o IP, verifica se e local, faz fallback se necessario |
| `get_ip()` | Endpoint `GET /api/ip` |
| `get_geo()` | Endpoint `GET /api/geo` |
| `StaticFiles mount` | Em producao, monta `frontend/dist/` na rota `/` |

### `frontend/`

| Arquivo | Funcao |
|---------|--------|
| `package.json` | Dependencias e scripts do frontend (`dev`, `build`, `preview`) |
| `bun.lock` | Lockfile do Bun |
| `vite.config.ts` | Configuracao do Vite: plugin React, plugin Tailwind, alias `@/` para `src/`, proxy de `/api` para `localhost:8000` |
| `tsconfig.json` | Configuracao do TypeScript: strict mode, path alias `@/*`, target ES2020 |
| `index.html` | HTML raiz da SPA. Contem meta tags de SEO e Open Graph em portugues |

#### `frontend/public/`

| Arquivo | Funcao |
|---------|--------|
| `icon.svg` | Favicon do site em formato SVG |

#### `frontend/src/`

| Arquivo | Funcao |
|---------|--------|
| `main.tsx` | Entrypoint do React. Importa as fontes (Outfit e JetBrains Mono), o CSS global e renderiza `<App />` em StrictMode |
| `App.tsx` | Componente raiz. Gerencia o estado global (`ip`, `geo`, `loading`), dispara os dois fetches (`/api/ip` e `/api/geo`) em paralelo no mount, e compoe o layout com Header, BackgroundGlow, IPSection, IPContext e Footer |
| `globals.css` | Tema de cores Tailwind 4 (dark-first), variaveis CSS para a paleta (background, foreground, primary, muted, etc.), fontes customizadas, utilitarios `.ip-glow`, `.gpu-layer`, `.glow-breathe`, e regras de `prefers-reduced-motion` |

#### `frontend/src/components/features/`

Componentes de funcionalidade — logica de negocio e interacao.

| Componente | Funcao |
|------------|--------|
| `IPSection.tsx` | Orquestra o bloco central: renderiza `IPDisplay` e `ActionPanel`. Gerencia o estado `justCopied` para o efeito visual de flash no IP ao copiar |
| `IPDisplay.tsx` | Exibe o IP com tipografia monoespacada. Separa os octetos com pontos estilizados (opacidade reduzida). Inclui animacao de entrada blur-to-focus (Framer Motion), loading state com dots animados, glow radial pulsante no fundo, e indicador "IPv4" com dot verde animado |
| `IPContext.tsx` | Mostra geodados abaixo do IP: localizacao (MapPin), provedor/ASN (Building2), timezone (Clock). Cada item tem tooltip no hover com dados extras (coordenadas, ASN, offset UTC). Tooltips desabilitados em dispositivos touch |
| `ActionPanel.tsx` | Botao "Copiar IP" com: borda rotativa em gradiente conico no hover, ripple effect no click, transicao animada do icone Copy → Check, hint de atalho (Cmd+C / Ctrl+C) adaptado ao OS, e estados visuais para copied/hover/disabled |

#### `frontend/src/components/layout/`

Componentes de layout — estrutura visual sem logica de negocio.

| Componente | Funcao |
|------------|--------|
| `Header.tsx` | Barra superior com logo "meuip" (icone Radio do Lucide + texto). Linha divisoria inferior com gradiente sutil |
| `Footer.tsx` | Rodape com icone de cadeado e mensagem "Seus dados nao sao armazenados" |
| `BackgroundGlow.tsx` | Camada decorativa fixa no fundo: dois glows radiais (azul e rosa) nos cantos, grid overlay 72px, e textura de ruido SVG (fractalNoise). Tudo com opacidade minima para nao competir com o conteudo |

---

## Escolhas de design

- **Dark-first** — fundo `hsl(230 20% 9%)` com glows sutis, grid overlay e textura de ruido.
- **Tipografia monoespacada** (JetBrains Mono) para o IP, com separacao visual dos octetos e `text-shadow` controlado.
- **Animacoes com proposito** — entrada com blur-to-focus, feedback visual no copiar, breathing glow no destaque central. Tudo via Framer Motion e CSS puro, composited na GPU.
- **Responsivo de verdade** — funciona em telas de 320px ate ultrawide. O IP usa `clamp()` para escalar sem quebrar.
- **Performance como restricao de design** — sem blur animado pesado, sem box-shadow em loop. As animacoes sao safe para Safari iOS e dispositivos com GPU limitada.
- **Acessibilidade** — `aria-live="polite"` no display de IP, `aria-label` no botao de copiar, `prefers-reduced-motion` desativa todas as animacoes.

---

## Rodando localmente

### Backend

```bash
cd backend
uv run uvicorn main:app --reload
```

> Requer [uv](https://docs.astral.sh/uv/). O `uv run` cria o virtualenv e instala as dependencias automaticamente na primeira execucao.

O backend roda em `http://localhost:8000`.

### Frontend

```bash
cd frontend
bun install
bun dev
```

> Compativel com `npm` — substitua `bun install` por `npm install` e `bun dev` por `npm run dev`.

Acesse `http://localhost:5173`. O Vite faz proxy de `/api/*` para o backend automaticamente.

Em desenvolvimento local, o IP e obtido via fallback externo (ipify).

---

## Deploy

Em producao, faca o build do frontend e sirva tudo via FastAPI:

```bash
cd frontend && bun run build    # gera frontend/dist/
cd ../backend && uv run uvicorn main:app --host 0.0.0.0 --port 8000
```

O FastAPI detecta `frontend/dist/` e monta automaticamente como arquivos estaticos na rota `/`.

O IP do visitante e capturado via headers `x-forwarded-for` / `x-real-ip`, que plataformas como Vercel, Cloudflare e Nginx injetam automaticamente.

---

## Fluxo de dados

```
Navegador
  │
  ├─ GET /api/ip  ──────►  FastAPI
  │                          ├─ extrai IP dos headers
  │                          ├─ se local → chama ipify
  │                          └─ retorna { ip }
  │
  ├─ GET /api/geo ──────►  FastAPI
  │                          ├─ resolve IP (mesma logica)
  │                          ├─ consulta ipapi.co
  │                          ├─ se falha → consulta ip-api.com
  │                          └─ retorna { ip, city, region, ... }
  │
  └─ Renderiza IP + geodados na tela
```

---

## Licenca

Projeto privado.
