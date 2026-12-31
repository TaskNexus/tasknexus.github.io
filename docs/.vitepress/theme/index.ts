import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import HomeEcosystem from './components/HomeEcosystem.vue';
import HomeFeatures from './components/HomeFeatures.vue';
import HomeHero from './components/HomeHero.vue';
import HomeQuickstart from './components/HomeQuickstart.vue';
import PluginCatalog from './components/PluginCatalog.vue';
import './style.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('HomeHero', HomeHero);
    app.component('HomeFeatures', HomeFeatures);
    app.component('HomeQuickstart', HomeQuickstart);
    app.component('HomeEcosystem', HomeEcosystem);
    app.component('PluginCatalog', PluginCatalog);
  },
} satisfies Theme;
