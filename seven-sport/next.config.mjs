/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Evita que o Next escolha um lockfile de diretório acima como raiz do workspace.
  outputFileTracingRoot: process.cwd(),
  poweredByHeader: false,
  // Servido como static export sob um subpath pelo server.js central
  // (servicostech.com.br/seven-sport). Mantenha o basePath em sincronia
  // com src/lib/base-path.ts.
  output: 'export',
  basePath: '/seven-sport',
  trailingSlash: true,
  images: {
    // Sem o servidor de otimização do Next no export estático.
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;
