import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function localStudyPlanApiPlugin(apiKey: string | undefined): Plugin {
  return {
    name: 'local-study-plan-api',
    configureServer(server) {
      server.middlewares.use('/api/study-plan', async (req, res, next) => {
        if (req.url && req.url !== '/' && req.url !== '') {
          return next();
        }
        const prevKey = process.env.GEMINI_API_KEY;
        if (!prevKey && apiKey) {
          process.env.GEMINI_API_KEY = apiKey;
        }
        try {
          const mod = await server.ssrLoadModule('/api/study-plan.ts');
          await mod.default(req, res);
        } catch (err) {
          console.error('Dev API handler error:', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Local API handler error' }));
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        hmr: false,
      },
      plugins: [react(), tailwindcss(), localStudyPlanApiPlugin(env.GEMINI_API_KEY || process.env.GEMINI_API_KEY)],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
