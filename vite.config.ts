import process from 'node:process';
import { URL, fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import { setupVitePlugins } from './build/plugins';
import { createViteProxy, getBuildTime } from './build/config';

export default defineConfig(configEnv => {
  const viteEnv = loadEnv(configEnv.mode, process.cwd()) as unknown as Env.ImportMeta;
  const buildTime = getBuildTime();
  const enableProxy = configEnv.command === 'serve' && !configEnv.isPreview;

  return {
    base: viteEnv.VITE_BASE_URL,
    resolve: {
      alias: {
        '~': fileURLToPath(new URL('./', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        'vuedraggable-original': fileURLToPath(
          new URL('./node_modules/vuedraggable/src/vuedraggable.js', import.meta.url)
        ),
        vuedraggable: fileURLToPath(new URL('./src/Lib/vuedraggable/index.ts', import.meta.url))
      },
      dedupe: ['vue', 'sortablejs']
    },
    optimizeDeps: {
      include: ['sortablejs', 'vuedraggable-original']
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
          additionalData: `@use "@/styles/scss/global.scss" as *;`,
        },
      },
    },
    plugins: setupVitePlugins(viteEnv, buildTime),
    define: {
      BUILD_TIME: JSON.stringify(buildTime),
    },
    server: {
      host: '0.0.0.0',
      port: 9527,
      open: true,
      proxy: createViteProxy(viteEnv, enableProxy),
    },
    preview: {
      port: 9725,
    },
    build: {
      reportCompressedSize: false,
      sourcemap: false,
      commonjsOptions: {
        ignoreTryCatch: false,
      },

      // ================================
      // ✅ 最终修复版：Rolldown 兼容配置
      // ================================
      rollupOptions: {
        // 🔥 修复 axios 找不到问题（关键！）
        external: ['axios', '@element-plus/icons-vue'],
        
        output: {
          manualChunks: {
            'vue-core': ['vue', 'vue-router', 'pinia'],
            'element-plus': ['element-plus'],
            'echarts': ['echarts'],
            'utils': ['dayjs'],
          },
          manualChunks(id) {
            if (id.includes('/src/views/')) {
              return 'view-' + id.split('/src/views/')[1].split('/')[0];
            }
            if (id.includes('/src/components/')) {
              return 'comp-' + id.split('/src/components/')[1].split('/')[0];
            }
            if (id.includes('/src/api/')) return 'api';
            if (id.includes('/src/stores/')) return 'stores';
            if (id.includes('/src/hooks/')) return 'hooks';
          },
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
        },
      },
    },
  };
});
