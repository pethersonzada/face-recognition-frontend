import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
export default defineConfig([...nextVitals, { rules: { '@next/next/no-before-interactive-script-outside-document': 'off' } }, globalIgnores(['out/**','.next/**'])]);
