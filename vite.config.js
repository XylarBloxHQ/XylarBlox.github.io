import seo from './seo.js';

// Relative asset paths, so the build works at a domain root or under /repository/.
export default { base: './', plugins: [seo()], build: { target: 'es2022', chunkSizeWarningLimit: 700 } };
