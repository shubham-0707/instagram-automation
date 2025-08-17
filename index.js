
const puppeteer = require("puppeteer");
const fs = require("fs");

// Helper function: Delays execution for a given number of milliseconds
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// List of friends to ignore (by display name). Add your own name or others you want to skip.
const IGNORE_FRIENDS = ["Shubham Singh"];

/**
 * Finds unread chat rows in the Instagram Direct inbox.
 * @param {puppeteer.Page} page - The Puppeteer page instance.
 * @returns {Promise<Array>} Array of unread chat row elements.
 */
async function findUnreadChatRows(page) {
  // Locate the chat list container
  const chatsList = await page.$('div[aria-label="Chats"][role="list"]');
  if (!chatsList) return [];
  // Get all chat rows
  const rows = await chatsList.$$('[role="presentation"]');
  const unread = [];
  for (const row of rows) {
    // Check if the row contains an "Unread" indicator
    const hasUnread = await row.evaluate((el) =>
      Array.from(el.querySelectorAll("div,span")).some(
        (n) => (n.textContent || "").trim() === "Unread"
      )
    );
    if (hasUnread) unread.push(row);
  }
  return unread;
}

/**
 * In an open chat thread, react with a heart (or other emoji) to any new reels.
 * @param {puppeteer.Page} page - The Puppeteer page instance.
 * @param {string} emoji - The emoji to react with (default: "❤️").
 */
async function reactToReelsInOpenChat(page, emoji = "❤️") {
  // Wait for message rows to appear
  await page
    .waitForSelector('div.x1n2onr6[role="row"]', { timeout: 15000 })
    .catch(() => {});
  const rows = await page.$$(`div.x1n2onr6[role="row"]`);
  if (!rows.length) return;

  // Iterate from latest to oldest
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];

    // Check if this row is a reel (has the like button)
    const reelBtn = await row.$(
      'div[role="button"][aria-label="Double tap to like"]'
    );
    if (!reelBtn) continue;

    // Hover to make reaction button visible
    try {
      await row.hover();
      await delay(400);
    } catch (_) {}

    // Find the reaction trigger (emoji button)
    let trigger =
      (await row.$('svg[aria-label^="React to message from"]')) ||
      (await row.$("span.x15yrdiy"));

    // If not found, wait and try again
    if (!trigger) {
      await delay(350);
      trigger =
        (await row.$('svg[aria-label^="React to message from"]')) ||
        (await row.$("span.x15yrdiy"));
    }

    // Check if the sender is in the ignore list
    if (trigger) {
      const label = await trigger.evaluate(el => el.getAttribute("aria-label"));
      if (label && IGNORE_FRIENDS.some(name => label.includes(name))) {
        trigger = null; // 🚫 skip if in ignore list
      }
    }

    if (!trigger) continue;

    // Click the reaction trigger
    await trigger.click();
    await delay(200);

    // Wait for the emoji dialog to appear
    const dialogSel = 'div[role="dialog"]';
    const dialog = await page
      .waitForSelector(dialogSel, { timeout: 4000 })
      .catch(() => null);
    if (!dialog) continue;

    // Try to click the desired emoji in the dialog
    const clicked = await page.evaluate(
      (dlgSel, targetEmoji) => {
        const dlg = document.querySelector(dlgSel);
        if (!dlg) return false;
        // Try to find the emoji button by text or aria-label
        const node =
          Array.from(dlg.querySelectorAll("button,span,div")).find(
            (n) => (n.textContent || "").trim() === targetEmoji
          ) ||
          Array.from(dlg.querySelectorAll("[aria-label]"))
            .find((n) => {
              const a = (n.getAttribute("aria-label") || "").toLowerCase();
              return a.includes("like") || a.includes(targetEmoji);
            });

        if (node) {
          node.click();
          return true;
        }
        return false;
      },
      dialogSel,
      emoji
    );

    // If not clicked, try to close the dialog
    if (!clicked) {
      try {
        const closeBtn =
          (await page.$('div[role="dialog"] [aria-label="Close"]')) ||
          (await page.$('div[role="dialog"] svg[aria-label="Close"]'));
        if (closeBtn) await closeBtn.click();
      } catch (_) {}
    }

    // Wait before processing the next reel (mimic human behavior)
    await delay(5000);
  }
}

// Main async IIFE to run the bot
(async () => {
  // 1️⃣ Load cookies from file (required for login)
  const cookiesString = fs.readFileSync("./cookies.json", "utf8");
  const cookies = JSON.parse(cookiesString);

  // 2️⃣ Launch Puppeteer browser (not headless for transparency)
  const browser = await puppeteer.launch({
    headless: false, // Set to true to run in background
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--start-maximized"
    ],
    defaultViewport: null,
  });

  const page = await browser.newPage();

  // 3️⃣ Go to Instagram and set cookies for authentication
  await page.goto("https://www.instagram.com", { waitUntil: "networkidle2" });
  await page.setCookie(...cookies);

  // 4️⃣ Reload Instagram (now logged in)
  await page.goto("https://www.instagram.com/direct/inbox/", {
    waitUntil: "networkidle2",
  });
  console.log("✅ Logged in with cookies");

  // 5️⃣ Wait for chats to load
  await delay(2000);

  // 6️⃣ Find unread chats in the inbox
  let unread = await findUnreadChatRows(page);
  console.log(`📬 Unread chats found: ${unread.length}`);

  // If no unread chats, scroll to load more and try again
  if (unread.length === 0) {
    const list = await page.$('div[aria-label="Chats"][role="list"]');
    if (list) {
      await list.evaluate((el) =>
        el.scrollBy({ top: 2000, behavior: "smooth" })
      );
      await delay(1200);
      unread = await findUnreadChatRows(page);
      console.log(`📬 After scroll, unread chats: ${unread.length}`);
    }
  }

  // 7️⃣ Process each unread chat one by one
  for (let i = 0; i < unread.length; i++) {
    try {
      console.log(`➡️ Opening unread chat ${i + 1}/${unread.length}`);
      const row = unread[i];
      await row.click();
      await delay(1200); // Wait for chat to open

      // React to any new reels in this chat
      await reactToReelsInOpenChat(page, "❤️");
      await delay(800);
    } catch (e) {
      console.log(`⚠️ Could not process chat ${i + 1}: ${e.message}`);
    }
  }

  console.log("🎉 Done reacting to reels in unread chats.");
  // Uncomment the next line to close the browser automatically after completion
  // await browser.close();
})();