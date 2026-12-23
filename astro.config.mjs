import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import tailwindcss from '@tailwindcss/vite';

/**
 * Removes @netlify/vite-plugin's dev-only local emulation middleware
 * (`vite-plugin-netlify`) during `astro dev` so it does not attempt to start
 * local Netlify Database or Deno Edge Functions (which fail with
 * `--allow-scripts` on older local Deno versions).
 * Production builds keep `@astrojs/netlify` and `vite-plugin-netlify:build` intact.
 */
function stripNetlifyDevEmulation() {
  const removeDevPlugin = (list) => {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const entry = list[i];
      if (Array.isArray(entry)) {
        removeDevPlugin(entry);
      } else if (entry && entry.name === 'vite-plugin-netlify') {
        list.splice(i, 1);
      }
    }
  };

  return {
    name: 'strip-netlify-dev-emulation',
    hooks: {
      'astro:config:done': ({ config }) => {
        if (Array.isArray(config.vite?.plugins)) {
          removeDevPlugin(config.vite.plugins);
        }
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  output: 'static',
  adapter: netlify({
    devFeatures: false,
  }),
  integrations: [stripNetlifyDevEmulation()],
  vite: {
    plugins: [tailwindcss()],
  },
});
