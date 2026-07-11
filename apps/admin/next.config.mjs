/** @type {import('next').NextConfig} */
const nextConfig = {
  // o core é TS cru consumido direto do workspace — Next precisa transpilá-lo
  transpilePackages: ["@dizimo/core"],
};

export default nextConfig;
