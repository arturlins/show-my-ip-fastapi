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

## Escolhas de design

O site e simples por natureza: mostra um numero. Mas simplicidade nao significa sem cuidado.

- **Dark-first** -- fundo escuro com glows sutis em gradiente, grid overlay e textura de ruido. Nada generico.
- **Tipografia monoespacada** (JetBrains Mono) para o IP, com separacao visual dos octetos e text-shadow controlado.
- **Animacoes com proposito** -- entrada com blur-to-focus, feedback visual no copiar, breathing glow no destaque central. Tudo via Framer Motion e CSS puro, composited na GPU.
- **Responsivo de verdade** -- funciona em telas de 320px ate ultrawide. O IP usa `clamp()` para escalar sem quebrar.
- **Performance como restricao de design** -- sem blur animado pesado, sem box-shadow em loop. As animacoes sao safe para Safari iOS e dispositivos com GPU limitada.

## Stack

- **Backend:** [FastAPI](https://fastapi.tiangolo.com) (Python) com [uv](https://docs.astral.sh/uv/) — serve a API de IP e geodados, e em producao serve o frontend como arquivos estaticos
- **Frontend:** [React](https://react.dev) 19 + [Vite](https://vite.dev) — SPA com hot reload e proxy para o backend em dev
- [Tailwind CSS](https://tailwindcss.com) 4
- [Framer Motion](https://www.framer.com/motion/)
- [Lucide React](https://lucide.dev) (icones)
- Fonts: [Outfit](https://fonts.google.com/specimen/Outfit) + [JetBrains Mono](https://www.jetbrains.com/lp/mono/)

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

## APIs utilizadas

- [ipapi.co](https://ipapi.co) — fonte primaria de geolocalizacao (cidade, regiao, pais, ISP, ASN, timezone, coordenadas).
- [ip-api.com](http://ip-api.com) — fallback de geolocalizacao, usado automaticamente se o ipapi.co estiver indisponivel.
- [ipify](https://www.ipify.org) — fallback para obter o IP publico em ambiente de desenvolvimento local.

## Deploy

Em producao, faca o build do frontend (`bun run build` na pasta `frontend/`) e sirva o FastAPI com o diretorio `frontend/dist/` montado como arquivos estaticos. O IP do visitante e capturado via headers `x-forwarded-for` / `x-real-ip`, que plataformas como Vercel, Cloudflare e Nginx injetam automaticamente.

## Licenca

Projeto privado.
