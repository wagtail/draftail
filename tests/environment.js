// Shim unimplemented DOM method.
window.open = () => {};

// Set by Vite during the Storybook build.
global.SVG_ICONS = "";
global.PKG_VERSION = "";

// stats-js relies on canvas, which does not work with jsdom in Vitest.
window.DISABLE_STATSGRAPH = true;
