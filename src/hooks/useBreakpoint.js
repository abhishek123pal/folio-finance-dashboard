import { useState, useEffect } from 'react';

// Single source of truth for breakpoints — matches CSS exactly.
// Components that need to conditionally render (not just style) subscribe here.
// CSS media queries handle pure styling; this hook handles conditional JSX.

const BREAKPOINTS = {
  mobile: 480,   // < 480px  → mobile
  tablet: 900,   // < 900px  → tablet
};

function getBreakpoint(width) {
  if (width < BREAKPOINTS.mobile) return 'mobile';
  if (width < BREAKPOINTS.tablet) return 'tablet';
  return 'desktop';
}

export function useBreakpoint() {
  const [breakpoint, setBreakpoint] = useState(() =>
    getBreakpoint(window.innerWidth)
  );

  useEffect(() => {
    // ResizeObserver on document.documentElement is more reliable than
    // window 'resize' event — it fires synchronously with layout, no debounce needed.
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        setBreakpoint(prev => {
          const next = getBreakpoint(width);
          // Only trigger re-render if breakpoint category actually changed
          return prev !== next ? next : prev;
        });
      }
    });

    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  return {
    breakpoint,
    isMobile:  breakpoint === 'mobile',
    isTablet:  breakpoint === 'tablet',
    isDesktop: breakpoint === 'desktop',
  };
}
