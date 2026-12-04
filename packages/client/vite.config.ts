import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Custom Vite plugin to prevent the dev server from auto-reloading
 * when a mobile browser tab is backgrounded / switched.
 * Mobile operating systems (iOS Safari, Android Chrome) pause network
 * sockets in background tabs. When Vite reconnects, its default behavior
 * is to call location.reload() which wipes the in-memory React vault state.
 */
function preventMobileDisconnectReload(): Plugin {
  return {
    name: 'prevent-mobile-disconnect-reload',
    enforce: 'pre',
    transform(code: string, id: string) {
      if (id.includes('client.mjs') || id.includes('@vite/client')) {
        return code.replace(
          /console\.log\(`\[vite\] server connection lost\. Polling for restart\.\.\.`\);[\s\S]*?location\.reload\(\);/,
          'console.log("[vite] mobile tab reconnect: state preserved without reloading.");'
        );
      }
      return null;
    }
  };
}

export default defineConfig({
  plugins: [preventMobileDisconnectReload(), react()],
  server: {
    port: 3000,
    host: true
  }
});
