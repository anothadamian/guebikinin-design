'use client';

import { useEffect } from 'react';

export default function LegacyScript() {
  useEffect(() => {
    if (window.__yellowBirthdayLegacyState) return;

    window.__yellowBirthdayLegacyState = 'loading';
    const script = document.createElement('script');
    script.src = '/legacy.js?v=design2-demo';
    script.async = true;
    script.dataset.yellowBirthdayLegacy = 'true';
    script.onload = () => {
      window.__yellowBirthdayLegacyState = 'loaded';
    };
    script.onerror = () => {
      delete window.__yellowBirthdayLegacyState;
    };
    document.body.appendChild(script);
  }, []);

  return <span data-legacy-loader hidden aria-hidden="true" />;
}
