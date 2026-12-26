import { defineConfig, globalIgnores } from 'eslint/config';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
export default defineConfig([
  ...nextCoreWebVitals,
  // Fiber owns mutable Three.js objects. Frame callbacks and scene effects must
  // update those objects in place; React Compiler's DOM immutability assumption
  // does not apply to this imperative renderer. Keep every other rule enabled.
  { files: ['src/components/world/**/*.{ts,tsx}'], rules: { 'react-hooks/immutability': 'off' } },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'artifacts/**', 'test-results/**', 'playwright-report/**', 'next-env.d.ts']),
]);
