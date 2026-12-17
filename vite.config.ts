import { defineConfig } from 'vite';

export default defineConfig({
  // Electron 通过 file:// 加载构建产物，资源路径必须使用相对路径
  base: './',
});
