export default defineNuxtPlugin(() => {
  // Sync document class with cookie-backed theme state after mount.
  const { initTheme } = useTheme();
  initTheme();
});
