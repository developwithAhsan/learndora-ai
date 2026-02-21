
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    server: {
      allowedHosts: [
        'edumind-production-b389.up.railway.app',
        'localhost',
        '.up.railway.app'
      ],
      port: parseInt(process.env.PORT) || 3000,
      host: true,
      strictPort: true
    },
    // This part is critical for the Free API to work after deployment
    define: {
      'process.env.API_KEY': JSON.stringify(env.API_KEY || process.env.API_KEY || '')
    }
  };
});
