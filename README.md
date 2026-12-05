This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Área do administrador da SSD

A rota `/torre` e as subrotas exigem uma sessão do Supabase Auth de um usuário
autorizado. A tela de entrada é `/torre/login`. Todas essas URLs recebem
`X-Robots-Tag: noindex, nofollow` e `Cache-Control: private, no-store`.
Mantenha-as fora do sitemap e dos menus públicos.

### Configuração antes da publicação

Na Hostinger, configure **Node.js 22.x** nas opções de build da aplicação SSD.
Mantenha o preset **Next.js**, o comando `npm run build` e a saída `.next`.
O script de produção usa Webpack para evitar a falha de inicialização do processo
de CSS observada no Turbopack da hospedagem.

1. No projeto **ssd-tecnologia** do Supabase, em **Authentication → Sign In / Providers**,
   desative novos cadastros e logins anônimos. Mantenha o provedor de e-mail habilitado.
   Configure a URL do site como `https://ssdtecnologia.com.br`.
2. Em **Authentication → Users**, crie a conta administrativa e copie o UUID
   do usuário. Defina a senha diretamente no painel, com uma senha forte e exclusiva.
   Para recuperar a conta nesta primeira etapa, use o painel do Supabase.
3. Configure as variáveis abaixo na aplicação da Hostinger. Para teste local,
   use um arquivo `.env.local` na raiz do repositório.

```dotenv
SSD_SUPABASE_URL=https://qgcnprzwnshvrfclwehx.supabase.co
SSD_SUPABASE_PUBLISHABLE_KEY=<chave publishable do projeto SSD>
SSD_TORRE_ADMIN_IDS=<UUID da conta administrativa>
```

O acesso permanece fechado enquanto faltar configuração. Para autorizar mais de
um administrador, separe os UUIDs com vírgula. Use HTTPS em produção. Não utilize
a chave secreta do Supabase para este fluxo.

```powershell
npm ci
npm run lint
npm run build
npm run dev
```

Confira `http://localhost:3000/torre`. Valide também uma subrota direta em
janela anônima, senha incorreta, conta sem permissão, login administrativo e
acesso após sair. Após o deploy, confirme os cabeçalhos na resposta pública
do login e confira que o site institucional continua acessível.

### Auditoria da implantação

O plano inicial e a infraestrutura ficam em
`supabase/migrations/20261205185703_torre_auditoria.sql`.
A liberação da Auditoria exige o mesmo UUID nas variáveis da Torre e na
tabela `public.ssd_audit_admins`. Em novos ambientes, após criar a conta,
insira na tabela apenas o UUID do administrador autorizado. A conta inicial
já foi liberada no projeto SSD. Use a sessão autenticada e a chave
publishable: as políticas RLS protegem leitura e edição.

### Piloto de suporte remoto

- Combine o atendimento pelo canal oficial da SSD e peça ao cliente para abrir
  `/suporte` no Windows. O botão baixa o executável portátil oficial do RustDesk.
- Solicite apenas o ID. No RustDesk do técnico, selecione **Solicitar aprovação**
  (Request approval) para que o cliente aceite a conexão manualmente na tela.
  Se necessário, o cliente pode conferir em **Configurações → Segurança**
  se a aprovação por clique está habilitada. O técnico não pede a senha do
  aplicativo, nem instala serviço ou configura acesso permanente.
- Acompanhe o teste em ambiente autorizado. Registre autorização, início e
  encerramento no registro interno escolhido pela SSD, sem guardar ID ou senhas
  na Auditoria. Encerre a conexão e peça ao cliente que feche o aplicativo.
- O piloto usa a infraestrutura pública do RustDesk. A página não recebe dados
  da sessão e não registra atendimentos automaticamente. A VPN é uma etapa posterior.
