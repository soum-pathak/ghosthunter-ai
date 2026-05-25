import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('=== GHOSTHUNTER AI DETERMINISTIC INGESTION TEST ===');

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

    // Function to run verification loop
    const verifyIngestion = async (iteration) => {
      console.log(`[QA] --- STARTING VERIFICATION ITERATION ${iteration} ---`);
      
      // Upload live_audit.csv
      const filePath = path.join(__dirname, 'live_audit.csv');
      console.log(`[QA] Uploading mock CSV file: ${filePath}`);
      const fileInput = await page.$('input#file-upload');
      if (!fileInput) {
        throw new Error('Could not find file-upload input element!');
      }
      await fileInput.uploadFile(filePath);
      
      console.log('[QA] Upload triggered. Awaiting ingestion and Jaro-Winkler scan...');
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Read anomalies count from the table rows
      const rows = await page.$$('tbody tr');
      console.log(`[QA] Discovered ${rows.length} rows in the flagged anomalies table.`);
      
      // Read anomalies count from the "Overview metrics" card
      const metricsText = await page.$$eval('span.tracking-tight', (elements) => 
        elements.map(el => el.textContent.trim())
      );
      console.log(`[QA] Metrics: Waste Leakage: ${metricsText[0]}, Threat Level/Count: ${metricsText[3]}`);

      // Verification checks
      if (rows.length !== 2) {
        throw new Error(`[QA FAILURE] Flagged grid has ${rows.length} rows instead of EXACTLY 2!`);
      }

      // Read names in table
      const names = await page.$$eval('tbody tr td:first-child .font-semibold', (elements) => 
        elements.map(el => el.textContent.trim())
      );
      console.log(`[QA] Flagged employee names in table: ${names.join(', ')}`);
      
      if (!names.includes('Sarah Jenkins') || !names.includes('David Vance')) {
        throw new Error('[QA FAILURE] Roster did not map Sarah Jenkins and David Vance correctly!');
      }

      // Verify the hero banner shows the uppercase name
      const heroTitle = await page.$eval('h2.text-3xl.md\\:text-4xl', el => el.textContent).catch(() => null);
      if (!heroTitle) {
        throw new Error('[QA FAILURE] GhostAlertHero banner is missing!');
      }
      console.log(`[QA] Hero Spotlight Title: "${heroTitle.trim()}"`);
      
      const containsSarah = heroTitle.includes('SARAH JENKINS');
      const containsDavid = heroTitle.includes('DAVID VANCE');
      if (!containsSarah && !containsDavid) {
        throw new Error('[QA FAILURE] Hero Spotlight does not display the expected capitalized employee name!');
      }
      
      console.log(`[QA PASS] Iteration ${iteration} successfully completed! Checked 2 anomalies and full uppercase hero spotlight.`);
    };

    // Run first iteration
    await verifyIngestion(1);

    // Refresh page and run second iteration to prove determinism
    console.log('[QA] Refreshing the page to test reproducibility...');
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Run second iteration
    await verifyIngestion(2);

    console.log('=== GHOSTHUNTER AI DETERMINISTIC INGESTION TEST PASSED ===');
    await browser.close();
    process.exit(0);
  } catch (error) {
    console.error('[QA] FAILURE ENCOUNTERED DURING INTEGRATION TEST:', error);
    if (browser) await browser.close();
    process.exit(1);
  }
})();
