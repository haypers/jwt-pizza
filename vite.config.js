import { defineConfig } from 'vite';
import istanbul from 'vite-plugin-istanbul';

export default defineConfig({
  build: {
    sourcemap: false,
  },
  plugins: [
    istanbul({
      include: 'src/*',
      exclude: ['node_modules'],
      extension: ['.js', '.ts', '.tsx'],
      requireEnv: true,
    }),
  ],
});
