import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// 단일 HTML 파일로 빌드: 더블클릭으로 열 수 있음
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
})
