import nextConfig from "eslint-config-next";

const config = [
  ...nextConfig,
  {
    ignores: [".next/**", "node_modules/**", "reference/**", "public/**", "test-results/**", "playwright-report/**"],
  },
];

export default config;
