# Casa do Hamburguer

Projeto full-stack — backend em Node.js + Prisma e frontend em Vite + React/TypeScript.

## Estrutura

- `back-end/` — API Node.js (TypeScript) com Prisma
- `front-end/` — aplicação React (TypeScript) com Vite

## Requisitos

- Node.js 22+ (requisito do Supabase Storage)
- npm ou yarn

## Configuração

1. Copie variáveis de ambiente de exemplo (se houver):

```powershell
cp back-end/.env.example back-end/.env
cp front-end/.env.example front-end/.env
```

2. Instale dependências:

```powershell
# no diretório raiz
cd back-end
npm install
cd ../front-end
npm install
```

3. Banco de dados (Prisma):

```powershell
# no back-end
npx prisma migrate deploy
npx prisma generate
```

## Imagens dos produtos

Crie no Supabase Storage um bucket público chamado `product-images`. Configure
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `SUPABASE_STORAGE_BUCKET` no
ambiente privado do backend (por exemplo, nas variáveis do serviço no Render).
Nunca coloque a chave `service_role` no frontend ou no GitHub.

As imagens antigas salvas no disco temporário do servidor não são migradas
automaticamente. Depois do deploy, entre como administrador e use **Alterar
imagem** em cada produto para reenviar o arquivo; os demais dados do produto
serão preservados.

## Rodar em desenvolvimento

```powershell
# backend
cd back-end
npm run dev

# frontend (em outra aba)
cd front-end
npm run dev
```

## Scripts úteis

- `back-end`: `npm run dev`, `npm run build`, `npm run start`
- `front-end`: `npm run dev`, `npm run build`, `npm run preview`

## Deploy

Coloque instruções aqui sobre o provedor (Vercel, Netlify, Heroku, etc.) se quiser.

## Licença

MIT
