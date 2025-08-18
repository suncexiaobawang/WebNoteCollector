import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
// import { crx } from '@crxjs/vite-plugin'
// import manifest from './public/manifest.json'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // crx({ manifest })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: path.resolve(__dirname, 'src/extension/popup/popup.tsx'),
        options: path.resolve(__dirname, 'src/extension/options/options.tsx'),
        background: path.resolve(__dirname, 'src/extension/background/background.ts'),
        content: path.resolve(__dirname, 'src/extension/content/content.ts'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]'
      }
    },
    // 确保生成的文件适合浏览器扩展
    target: 'es2020',
    minify: false, // 便于调试
  },
  // 公共文件处理
  publicDir: 'public'
})