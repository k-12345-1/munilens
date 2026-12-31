import{defineConfig}from'vite';import react from'@vitejs/plugin-react';
export default defineConfig({base:'./',plugins:[react()],build:{chunkSizeWarningLimit:2500,assetsInlineLimit:0,rollupOptions:{output:{entryFileNames:'assets/app.js',chunkFileNames:'assets/[name].js',assetFileNames:'assets/[name][extname]'}}}});
