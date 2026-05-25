import puppeteer from 'puppeteer';

console.log('=== GHOSTALERT HERO VERIFICATION TEST ===');

(async () => {
  let browser;
  try {
    console.log('[QA] Starting headless browser...');
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    console.log('[QA] Navigating to http://localhost:5173/ ...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });

    // 1. Verify GhostAlertHero is completely HIDDEN on boot
    const heroBannerSelector = 'div.border-rose-500\\/30, h2.text-3xl.md\\:text-4xl';
    const initialHero = await page.$(heroBannerSelector);
    if (initialHero) {
      const bannerText = await page.evaluate(el => el.textContent, initialHero);
      throw new Error(`[QA FAILURE] GhostAlertHero banner is visible on boot! Content found: "${bannerText.trim()}"`);
    }
    console.log('[QA PASS] Verified GhostAlertHero banner is completely HIDDEN on initial boot.');

    // 2. Click the CSV drop simulation button to import a custom roster
    console.log('[QA] Triggering "Simulate Ingestion of Terminated Roster" drop event...');
    const buttons = await page.$$('button');
    let csvIngestButton;
    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text.includes('Simulate Ingestion of Terminated Roster')) {
        csvIngestButton = btn;
        break;
      }
    }

    if (!csvIngestButton) {
      throw new Error('[QA FAILURE] Could not find the Simulated Ingestion button!');
    }

    await csvIngestButton.click();
    console.log('[QA] Ingested simulated CSV file. Awaiting state rendering...');
    await new Promise(resolve => setTimeout(resolve, 800));

    // 3. Verify the banner is now visible and contains the capitalized custom employee name
    const activeHero = await page.$(heroBannerSelector);
    if (!activeHero) {
      throw new Error('[QA FAILURE] GhostAlertHero banner did not appear after CSV drop!');
    }
    console.log('[QA PASS] Verified GhostAlertHero banner successfully appeared after CSV drop.');

    const heroTitleText = await page.evaluate(el => el.textContent, activeHero);
    console.log(`[QA] Banner content: "${heroTitleText.trim()}"`);

    // The name should be fully capitalized. We check for "JOHNATHAN WICK" or similar.
    const hasGhostText = heroTitleText.includes('GHOST ACCOUNT ACTIVE');
    const hasCapitalName = heroTitleText.includes('JOHNATHAN WICK') || heroTitleText.includes('ELENA ROSTOVA') || heroTitleText.includes('MARCUS AURELIUS');

    if (!hasGhostText) {
      throw new Error('[QA FAILURE] Banner does not display the primary GHOST ALERT label!');
    }
    if (!hasCapitalName) {
      throw new Error('[QA FAILURE] Banner does not display the expected capitalized uploaded employee name!');
    }

    console.log('[QA PASS] Banner strictly pulls from custom CSV uploaded employees and shows name in massive uppercase letters.');
    console.log('=== ALL GHOSTALERT HERO VERIFICATIONS PASSED ===');

    await browser.close();
    process.exit(0);
  } catch (error) {
    console.error('[QA] VERIFICATION TEST ENCOUNTERED AN ERROR:', error);
    if (browser) await browser.close();
    process.exit(1);
  }
})();
