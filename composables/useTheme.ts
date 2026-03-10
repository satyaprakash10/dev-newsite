import type { Theme } from "~/types";

const COOKIE_KEY = "theme";

export function useTheme() {
  // Keep SSR and client in sync by using a cookie (SSR-readable).
  // Avoid auto-switching based on prefers-color-scheme, which can cause hydration mismatches.
  const themeCookie = useCookie<Theme>(COOKIE_KEY, { default: () => "light" });
  const colorMode = useState<Theme>("theme", () => themeCookie.value);

  const isDark = computed(() => colorMode.value === "dark");

  function setTheme(theme: Theme) {
    colorMode.value = theme;
    themeCookie.value = theme;
    if (import.meta.client) {
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
  }

  function toggle() {
    setTheme(isDark.value ? "light" : "dark");
  }

  function initTheme() {
    // Ensure the document class matches the current state/cookie.
    if (import.meta.client)
      document.documentElement.classList.toggle("dark", isDark.value);
  }

  onMounted(initTheme);

  return { isDark, setTheme, toggle, initTheme };
}
