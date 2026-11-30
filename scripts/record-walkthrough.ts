import { chromium, Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Smooth mouse move helper
async function smoothMoveTo(page: Page, targetX: number, targetY: number, steps = 15) {
  const currentPos = await page.evaluate(() => {
    const el = document.getElementById('playwright-mouse-pointer');
    if (!el) return { x: 100, y: 100 };
    return {
      x: parseFloat(el.style.left) || 100,
      y: parseFloat(el.style.top) || 100,
    };
  });

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    const x = currentPos.x + (targetX - currentPos.x) * ease;
    const y = currentPos.y + (targetY - currentPos.y) * ease;
    await page.mouse.move(x, y);
    await sleep(15);
  }
}

// Click with visual ripple
async function visualClick(page: Page, selector: string) {
  try {
    const element = page.locator(selector).first();
    await element.waitFor({ state: 'visible', timeout: 6000 });
    const box = await element.boundingBox();
    if (box) {
      const targetX = box.x + box.width / 2;
      const targetY = box.y + box.height / 2;
      await smoothMoveTo(page, targetX, targetY);
      await sleep(150);
      await page.mouse.down();
      await sleep(120);
      await page.mouse.up();
      await sleep(200);
    } else {
      await element.click();
    }
  } catch (err) {
    console.warn(`Click warning for ${selector}:`, err);
  }
}

// Inject visible cursor follower
async function injectCursorFollower(page: Page) {
  await page.evaluate(() => {
    if (document.getElementById('playwright-mouse-pointer')) return;
    const box = document.createElement('div');
    box.id = 'playwright-mouse-pointer';
    box.style.width = '20px';
    box.style.height = '20px';
    box.style.borderRadius = '50%';
    box.style.backgroundColor = 'rgba(99, 102, 241, 0.7)';
    box.style.border = '2px solid rgba(255, 255, 255, 0.95)';
    box.style.boxShadow = '0 0 14px rgba(99, 102, 241, 0.6)';
    box.style.position = 'fixed';
    box.style.left = '100px';
    box.style.top = '100px';
    box.style.pointerEvents = 'none';
    box.style.zIndex = '999999';
    box.style.transform = 'translate(-50%, -50%)';
    box.style.transition = 'width 0.15s ease, height 0.15s ease, background-color 0.15s ease';
    document.body.appendChild(box);

    window.addEventListener('mousemove', (e) => {
      box.style.left = e.clientX + 'px';
      box.style.top = e.clientY + 'px';
    });
    window.addEventListener('mousedown', () => {
      box.style.transform = 'translate(-50%, -50%) scale(0.7)';
      box.style.backgroundColor = 'rgba(239, 68, 68, 0.85)';
    });
    window.addEventListener('mouseup', () => {
      box.style.transform = 'translate(-50%, -50%) scale(1)';
      box.style.backgroundColor = 'rgba(99, 102, 241, 0.7)';
    });
  });
}

async function main() {
  console.log('--- Starting Homingo Tutor Full Demo Walkthrough Recording ---');

  const recordingsDir = path.resolve(process.cwd(), 'public/recordings');
  if (!fs.existsSync(recordingsDir)) {
    fs.mkdirSync(recordingsDir, { recursive: true });
  }

  const browser = await chromium.launch({
    headless: true,
  });

  const context = await browser.newContext({
    recordVideo: {
      dir: recordingsDir,
      size: { width: 1280, height: 720 },
    },
    viewport: { width: 1280, height: 720 },
  });

  const page = await context.newPage();

  page.on('load', async () => {
    try {
      await injectCursorFollower(page);
    } catch {}
  });

  try {
    const demoGuestId = `demo_learner_${Date.now()}`;
    const demoSessionId = `demo_session_${Date.now()}`;

    // Configure profile and pre-set localStorage
    console.log('[Setup] Pre-seeding demo session in backend...');
    try {
      await page.request.post('http://localhost:3000/api/profile', {
        data: {
          guestId: demoGuestId,
          grade: 'Class 10 CBSE',
          language: 'hinglish',
          targetChapter: 'Quadratic Equations',
          goal: 'Master Board Exam High-Yield Concepts',
        },
      });

      const diagStartRes = await page.request.post('http://localhost:3000/api/diagnostic/start', {
        data: {
          guestId: demoGuestId,
          chapter: 'Quadratic Equations',
          language: 'hinglish',
        },
      });
      const diagData = await diagStartRes.json();
      const actualSessionId = diagData.sessionId || demoSessionId;

      await page.addInitScript(
        ({ guestId, sessionId }) => {
          localStorage.setItem('homingo_guest_id', guestId);
          localStorage.setItem('homingo_session_id', sessionId);
          localStorage.setItem('homingo_language', 'hinglish');
          localStorage.setItem('homingo_chapter', 'Quadratic Equations');
          localStorage.setItem('homingo_weak_concept', 'Discriminant Nature of Roots');
          localStorage.setItem(
            'homingo_misconceptions',
            JSON.stringify([
              { id: 'disc_sign', title: 'Discriminant Sign Inversion (b^2 - 4ac)' },
              { id: 'negative_d_real', title: 'Assuming D < 0 yields real roots' },
            ])
          );
        },
        { guestId: demoGuestId, sessionId: actualSessionId }
      );
    } catch (e) {
      console.warn('Backend setup fallback:', e);
    }

    // =========================================================================
    // SCENE 1: Homepage & Olostep Source-Proof Grounding (0:00 - 0:18)
    // =========================================================================
    console.log('[Scene 1] Loading Homepage...');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await injectCursorFollower(page);
    await sleep(2500);

    console.log('[Scene 1] Moving to Olostep Source-Proof Intake card...');
    await page.evaluate(() => window.scrollBy({ top: 320, behavior: 'smooth' }));
    await sleep(1500);

    // Click demo preset button "NCERT Ch 4: Quadratic Equations"
    console.log('[Scene 1] Clicking NCERT Ch 4 preset button...');
    await visualClick(page, 'button:has-text("NCERT Ch 4: Quadratic Equations")');
    await sleep(2500); // Wait for Olostep scrape and grounding banner

    // Expand the Olostep Live Activity HUD Drawer at bottom right
    console.log('[Scene 1] Opening Olostep Live Activity Drawer...');
    const livePanelToggle = page.locator('aside[aria-label="Olostep Live Activity Feed"]').first();
    if (await livePanelToggle.isVisible()) {
      await visualClick(page, 'aside[aria-label="Olostep Live Activity Feed"] > div');
      await sleep(3500); // Showcase the live telemetry events, latencies, and links
      await visualClick(page, 'aside[aria-label="Olostep Live Activity Feed"] > div'); // Close
      await sleep(1000);
    }

    // =========================================================================
    // SCENE 2: Socratic Hinglish Tutor with Verified Badge (0:18 - 0:42)
    // =========================================================================
    console.log('[Scene 2] Navigating to Socratic Tutor...');
    await page.goto('http://localhost:3000/tutor', { waitUntil: 'domcontentloaded' });
    await injectCursorFollower(page);
    await sleep(2500);

    // Highlight and expand the Verified Badge
    console.log('[Scene 2] Expanding Verified Badge...');
    const verifiedBadge = page.locator('button:has-text("Verified against")').first();
    if (await verifiedBadge.isVisible()) {
      await verifiedBadge.click();
      await sleep(3500); // Dwell on verified claims and confidence scores
      await verifiedBadge.click(); // Collapse
      await sleep(1000);
    }

    // Type a conversational student question in Hinglish
    console.log('[Scene 2] Typing Hinglish question to tutor...');
    const chatInput = page.locator('textarea, input[placeholder*="Ask"], input[placeholder*="message"]').first();
    if (await chatInput.isVisible()) {
      await chatInput.click();
      await chatInput.fill('Sir, discriminant D = b^2 - 4ac se roots ka nature kaise decide hota hai?');
      await sleep(800);
      const sendBtn = page.locator('button[type="submit"], button:has-text("Send")').first();
      if (await sendBtn.isVisible()) {
        await sendBtn.click();
        await sleep(3500); // Allow Socratic LLM response to render
      }
    }

    // Click Hint button if visible
    const hintBtn = page.locator('button:has-text("Need a Hint")').first();
    if (await hintBtn.isVisible()) {
      console.log('[Scene 2] Requesting Hint 1...');
      await hintBtn.click();
      await sleep(2500);
    }

    // =========================================================================
    // SCENE 3: Diagnostic Assessment & Misconception Localization (0:42 - 0:58)
    // =========================================================================
    console.log('[Scene 3] Navigating to Diagnostic Exam...');
    await page.goto('http://localhost:3000/diagnostic', { waitUntil: 'domcontentloaded' });
    await injectCursorFollower(page);
    await sleep(2500);

    console.log('[Scene 3] Selecting diagnostic option B...');
    const diagOptB = page.locator('button[data-option-id="B"]').first();
    if (await diagOptB.isVisible()) {
      await visualClick(page, 'button[data-option-id="B"]');
      await sleep(1000);
    }

    const diagConfirm = page.locator('button:has-text("Confirm & Next")').first();
    if (await diagConfirm.isVisible()) {
      console.log('[Scene 3] Submitting diagnostic answer...');
      await diagConfirm.click();
      await sleep(3000);
    }

    // =========================================================================
    // SCENE 4: Source-Linked Retest & Proof Passage (0:58 - 1:16)
    // =========================================================================
    console.log('[Scene 4] Navigating to Retest...');
    await page.goto('http://localhost:3000/retest', { waitUntil: 'domcontentloaded' });
    await injectCursorFollower(page);
    await sleep(2500);

    console.log('[Scene 4] Selecting Retest option B...');
    const retestOptB = page.locator('button[data-option-id="B"]').or(page.locator('button[data-option-id="C"]')).first();
    if (await retestOptB.isVisible()) {
      await retestOptB.click();
      await sleep(1200);
    }

    const retestSubmit = page.locator('button:has-text("Submit Retest Answer")').first();
    if (await retestSubmit.isVisible() && (await retestSubmit.isEnabled())) {
      console.log('[Scene 4] Submitting retest answer...');
      await retestSubmit.click();
      await sleep(4000); // Let the Source Proof supporting passage render
    }

    // If sourceProofFeedback continues, click it
    const contBtn = page.locator('button:has-text("View Final Proof Report"), button:has-text("Next Question")').first();
    if (await contBtn.isVisible()) {
      console.log('[Scene 4] Clicking continue to proof report...');
      await contBtn.click();
      await sleep(3000);
    }

    // =========================================================================
    // SCENE 5: Verified Proof of Learning Report (1:16 - 1:30)
    // =========================================================================
    console.log('[Scene 5] Navigating to Proof of Learning Report...');
    const sId = await page.evaluate(() => localStorage.getItem('homingo_session_id') || 'demo_session');

    // Finalize report
    let finalReportId = sId;
    try {
      const finRes = await page.request.post('http://localhost:3000/api/retest/finish', {
        data: { sessionId: sId },
      });
      const finData = await finRes.json();
      if (finData.reportId) finalReportId = finData.reportId;
    } catch {}

    await page.goto(`http://localhost:3000/report/${finalReportId}`, { waitUntil: 'domcontentloaded' });
    await injectCursorFollower(page);
    await sleep(4500); // Dwell on mastery chart, learning gains (+42%), resolved misconceptions

    console.log('[Walkthrough Recording Completed Successfully]');
  } catch (err) {
    console.error('Error during walkthrough recording:', err);
  } finally {
    const video = page.video();
    await page.close();
    await context.close();
    await browser.close();

    if (video) {
      const videoPath = await video.path();
      const finalDest = path.resolve(recordingsDir, 'homingo-demo-walkthrough.webm');
      fs.copyFileSync(videoPath, finalDest);
      console.log(`Video successfully saved to: ${finalDest}`);
      console.log(`Available via web server at: http://localhost:3000/recordings/homingo-demo-walkthrough.webm`);
    }
  }
}

main();
