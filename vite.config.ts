import {defineConfig} from 'vite'
import {personalSite} from './build/site'

export default defineConfig({
    base: '/',
    plugins: [personalSite()],
    build: {
        outDir: 'out',
        emptyOutDir: true,
        target: 'es2020',
        assetsInlineLimit: 0,
        // the particle engine (three.js) is its own chunk, loaded after the page; it is large on purpose
        chunkSizeWarningLimit: 700
    }
})
