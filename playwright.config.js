import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/browser.spec.js',
  use: { baseURL: 'http://127.0.0.1:4173/tax-cap-simulator/', browserName: 'chromium', headless: true },
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', url: 'http://127.0.0.1:4173/tax-cap-simulator/', reuseExistingServer: false },
});
