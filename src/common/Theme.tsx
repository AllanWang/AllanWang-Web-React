import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { PaletteMode } from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";

const STORAGE_KEY = "color-mode";

type ColorModeContextValue = {
  mode: PaletteMode;
  toggleColorMode: () => void;
};

const ColorModeContext = createContext<ColorModeContextValue>({
  mode: "light",
  toggleColorMode: () => {},
});

export function useColorMode(): ColorModeContextValue {
  return useContext(ColorModeContext);
}

function getInitialMode(): PaletteMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // Ignore storage errors (e.g. private mode)
  }
  if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function buildTheme(mode: PaletteMode) {
  return createTheme({
    palette: {
      mode,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: (themeParam) => ({
          "main a": {
            color: themeParam.palette.primary.main,
          },
        }),
      },
    },
  });
}

// Keep default exportable light theme reference for backwards compatibility if needed
export const theme = buildTheme("light");

export function AppThemeProvider(props: { children: React.ReactNode }) {
  const [mode, setMode] = useState<PaletteMode>(getInitialMode);
  const [hasExplicitPreference, setHasExplicitPreference] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === "light" || saved === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (hasExplicitPreference) return;
    const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mediaQuery) return;
    const handleChange = (e: MediaQueryListEvent) => {
      setMode(e.matches ? "dark" : "light");
    };
    mediaQuery.addEventListener?.("change", handleChange);
    return () => mediaQuery.removeEventListener?.("change", handleChange);
  }, [hasExplicitPreference]);

  useEffect(() => {
    document.documentElement.style.colorScheme = mode;
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", mode === "dark" ? "#121212" : "#f5f5f5");
    }
  }, [mode]);

  const colorMode = useMemo<ColorModeContextValue>(
    () => ({
      mode,
      toggleColorMode: () => {
        setHasExplicitPreference(true);
        setMode((prev) => {
          const next: PaletteMode = prev === "light" ? "dark" : "light";
          try {
            window.localStorage.setItem(STORAGE_KEY, next);
          } catch {
            // Ignore storage errors
          }
          return next;
        });
      },
    }),
    [mode]
  );

  const activeTheme = useMemo(() => buildTheme(mode), [mode]);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={activeTheme}>{props.children}</ThemeProvider>
    </ColorModeContext.Provider>
  );
}
