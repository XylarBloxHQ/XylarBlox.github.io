# Responsive update

The original visual identity and desktop 3D scene are retained. Mobile, reduced-motion and data-saving visitors receive a static layout with accessible theme controls. The 559 kB uncompressed 3D module is not requested in these modes. Native scrolling replaces Lenis. The desktop render loop stops outside the scene and in hidden tabs.

Mobile navigation supports closing with Escape and closes after choosing a link. Install controls remain keyboard accessible. Privacy controls are explicitly labelled as a preview of Rosemary settings.

Build with pnpm install and pnpm run build. Upload the contents of dist to a static host. Nothing has been published. The existing domain and release links are retained.

Chromium checks passed at widths 320, 390, 768 and 1440 with no page errors or horizontal overflow. Theme and distribution selection and navigation were exercised. A desktop WebGL smoke test also passed. Physical iOS and Android devices were not tested.

Historical benchmark figures in the supplied archive have been retained and have not been independently remeasured for this website task.

## GitHub Pages update

The website now describes the macOS and Android runtimes, the upcoming Linux video themes, local custom video presets, and maintenance features in development. Upcoming features are labelled so they are not confused with the current release. The site uses the project Pages URL and relative local assets so it also works under a repository path.
