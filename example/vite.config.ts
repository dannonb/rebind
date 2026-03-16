import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'rebind': path.resolve(__dirname, '../dist/index.esm.js')
    }
  }
});
