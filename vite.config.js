import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The deploy workflow uploads the "build" folder to S3.
  build: { outDir: 'build' },
  // Port 3000 is already allowed by the backend CORS setting.
  server: { port: 3000 },
});
