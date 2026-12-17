// Applies the saved theme and blueprint preference before first paint.
// Rendered inline by src/layouts/Workshop.astro and hashed for the Content-Security-Policy in
// astro.config.mjs, so both always use this exact text.
export const themeInit = "try{for(const key of['theme','blueprint']){const stored=localStorage.getItem('workshop-'+key);if(stored)document.documentElement.dataset[key]=stored}}catch{}";
