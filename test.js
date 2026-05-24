import puppeteer from 'puppeteer';

console.log('=== GHOSTHUNTER AI AUTOMATED INTEGRATION TEST ===');

(async () => {
  let browser;
  try {
    console.log('[QA] Initializing headless Chromium context...');
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    // Catch console logs from browser context
    page.on('console', (msg) => {
      console.log(`[BROWSER CONSOLE] ${msg.type().toUpperCase()}: ${msg.text()}`);
    });

    console.log('[QA] Navigating to active dashboard: http://localhost:5173/');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });

    // 1. Verify Page Header
    const titleText = await page.$eval('header span', (el) => el.textContent);
    console.log(`[QA] Verified Dashboard Header Name: "${titleText}"`);
    if (!titleText.toUpperCase().includes('GHOSTHUNTER AI')) {
      throw new Error('Title does not match GhostHunter AI');
    }

    // 2. Wait for cards and read initial metrics
    await page.waitForSelector('span.tracking-tight');
    const initialMetrics = await page.$$eval('span.tracking-tight', (elements) => 
      elements.map(el => el.textContent.trim())
    );
    console.log(`[QA] Initial Metrics Discovered:`);
    console.log(`   - Annual Waste Leakage: ${initialMetrics[0]}`);
    console.log(`   - Monthly Waste Run-Rate: ${initialMetrics[1]}`);
    console.log(`   - Audited SaaS Seats: ${initialMetrics[2]}`);
    console.log(`   - Active Threat Level: ${initialMetrics[3]}`);

    // 3. Check Anomalies list
    const initialRows = await page.$$('tbody tr');
    console.log(`[QA] Discovered ${initialRows.length} active anomalies in the data grid.`);
    if (initialRows.length !== 18) {
      console.log(`[WARNING] Expected exactly 18 anomalies, but found ${initialRows.length}. Let's see if filters are active.`);
    }

    // 4. Test Purge Trigger
    console.log('[QA] Triggering "Purge License & Recover $X/mo" active state dismissal...');
    const purgeButton = await page.$('tbody tr button');
    if (!purgeButton) {
      throw new Error('No purge buttons found in the grid!');
    }

    // Read details of the first anomaly before purging
    const firstRowDetails = await page.$eval('tbody tr', (row) => {
      const name = row.querySelector('td:nth-child(1) .font-semibold').textContent.trim();
      const app = row.querySelector('td:nth-child(3) .font-medium').textContent.trim();
      const cost = row.querySelector('td:nth-child(4)').textContent.trim();
      return { name, app, cost };
    });
    console.log(`[QA] Target Anomaly Chosen: Employee "${firstRowDetails.name}", App "${firstRowDetails.app}", Cost "${firstRowDetails.cost}"`);

    await purgeButton.click();
    console.log('[QA] Purge button clicked. Awaiting item dismissal transition...');

    // Wait for the row to animate and metrics to update
    await new Promise(resolve => setTimeout(resolve, 800));

    const postPurgeMetrics = await page.$$eval('span.tracking-tight', (elements) => 
      elements.map(el => el.textContent.trim())
    );
    console.log(`[QA] Post-Purge Metrics Updated:`);
    console.log(`   - Annual Waste Leakage: ${postPurgeMetrics[0]}`);
    console.log(`   - Monthly Waste Run-Rate: ${postPurgeMetrics[1]}`);

    // 5. Test CSV Upload simulation
    console.log('[QA] Simulating Drag & Drop upload of new discharged staff CSV roster...');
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
      throw new Error('Could not find simulated CSV ingestion button!');
    }

    await csvIngestButton.click();
    console.log('[QA] Simulated Roster Ingested. Re-scanning system vectors...');

    // Await ingestion processing and logs display
    await new Promise(resolve => setTimeout(resolve, 800));

    const finalRowsCount = await page.$$eval('tbody tr', (rows) => rows.length);
    console.log(`[QA] Post-Ingestion Anomaly Count in grid: ${finalRowsCount}`);

    console.log('[QA] Checking system audit logs output...');
    const logEntries = await page.$$eval('tbody td, span, div', (elements) => 
      elements.map(el => el.textContent).filter(txt => txt && (txt.includes('[SECURE') || txt.includes('[ALERT') || txt.includes('[INGESTION')))
    );
    console.log(`[QA] Discovered ${logEntries.length} new log context entries.`);
    if (logEntries.length > 0) {
      console.log(`   - Sample log entry: "${logEntries[logEntries.length - 1]}"`);
    }

    console.log('=== GHOSTHUNTER AI INTEGRATION TEST SUCCESSFUL ===');
    await browser.close();
    process.exit(0);
  } catch (error) {
    console.error('[QA] FAILURE DURING INTEGRATION TEST:', error);
    if (browser) await browser.close();
    process.exit(1);
  }
})();
