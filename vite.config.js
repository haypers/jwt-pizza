import { defineConfig } from 'vite';
import istanbul from 'vite-plugin-istanbul';

const DEV_CONNECT_SRC =
  "connect-src 'self' https://pizza-service.ofthegoverned.com https://pizza-factory.cs329.click ws://localhost:5173 ws://127.0.0.1:5173;";

export default defineConfig(({ command }) => ({
  build: {
    sourcemap: false,
  },
  server: {
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
    },
  },
  plugins: [
    {
      name: 'dev-csp',
      transformIndexHtml(html) {
        if (command !== 'serve') {
          return html;
        }
        return html.replace("connect-src 'self' https://pizza-service.ofthegoverned.com https://pizza-factory.cs329.click;", DEV_CONNECT_SRC);
      },
    },
    istanbul({
      include: 'src/*',
      exclude: ['node_modules'],
      extension: ['.js', '.ts', '.tsx'],
      requireEnv: true,
    }),
  ],
}));
