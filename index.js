const puppeteer = require("puppeteer");
const fs = require("fs");

// small helper compatible with all Puppeteer versions
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

//ignored friends Global list.
const IGNORE_FRIENDS = ["Shubham Singh"];

// --- CORE: find unread chats in the left pane (within aria-label="Chats") ---
async function findUnreadChatRows(page) {
  const chatsList = await page.$('div[aria-label="Chats"][role="list"]');
  if (!chatsList) return [];
  const rows = await chatsList.$$('[role="presentation"]');
  const unread = [];
  for (const row of rows) {
    const hasUnread = await row.evaluate((el) =>
      Array.from(el.querySelectorAll("div,span")).some(
        (n) => (n.textContent || "").trim() === "Unread"
      )
    );
    if (hasUnread) unread.push(row);
  }
  return unread;
}

// --- CORE: in an open chat thread, react with ❤️ to any reel rows ---
async function reactToReelsInOpenChat(page, emoji = "❤️") {
  await page
    .waitForSelector('div.x1n2onr6[role="row"]', { timeout: 15000 })
    .catch(() => {});
  const rows = await page.$$(`div.x1n2onr6[role="row"]`);
  if (!rows.length) return;

  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];

    const reelBtn = await row.$(
      'div[role="button"][aria-label="Double tap to like"]'
    );
    if (!reelBtn) continue;

    try {
      await row.hover();
      await delay(400);
    } catch (_) {}

    let trigger =
  (await row.$('svg[aria-label^="React to message from"]')) ||
  (await row.$("span.x15yrdiy"));

if (!trigger) {
  await delay(350);
  trigger =
    (await row.$('svg[aria-label^="React to message from"]')) ||
    (await row.$("span.x15yrdiy"));
}

if (trigger) {
  const label = await trigger.evaluate(el => el.getAttribute("aria-label"));
  if (label && IGNORE_FRIENDS.some(name => label.includes(name))) {
    trigger = null; // 🚫 skip if in ignore list
  }
}

if (!trigger) continue;

    await trigger.click();
    await delay(200);

    const dialogSel = 'div[role="dialog"]';
    const dialog = await page
      .waitForSelector(dialogSel, { timeout: 4000 })
      .catch(() => null);
    if (!dialog) continue;

    const clicked = await page.evaluate(
      (dlgSel, targetEmoji) => {
        const dlg = document.querySelector(dlgSel);
        if (!dlg) return false;
        const node =
          Array.from(dlg.querySelectorAll("button,span,div")).find(
            (n) => (n.textContent || "").trim() === targetEmoji
          ) ||
          Array.from(dlg.querySelectorAll("[aria-label]")).find((n) => {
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

    if (!clicked) {
      try {
        const closeBtn =
          (await page.$('div[role="dialog"] [aria-label="Close"]')) ||
          (await page.$('div[role="dialog"] svg[aria-label="Close"]'));
        if (closeBtn) await closeBtn.click();
      } catch (_) {}
    }

    await delay(5000);
  }
}

(async () => {
  // 1️⃣ Load cookies from file
  const cookiesString = fs.readFileSync("./cookies.json", "utf8");
  const cookies = JSON.parse(cookiesString);

  // 2️⃣ Launch browser
  const browser = await puppeteer.launch({
    headless: false,
    args: [
        "--no-sandbox", 
        "--disable-setuid-sandbox",
        "--start-maximized"
    ],
    defaultViewport: null,
  });

  const page = await browser.newPage();

  // 3️⃣ Go to IG once, then set cookies
  await page.goto("https://www.instagram.com", { waitUntil: "networkidle2" });
  await page.setCookie(...cookies);

  // 4️⃣ Reload with cookies (now logged in)
  await page.goto("https://www.instagram.com/direct/inbox/", {
    waitUntil: "networkidle2",
  });
  console.log("✅ Logged in with cookies");

  // 5️⃣ Wait for chats to load
  await delay(2000);

  // 6️⃣ Find unread chats
  let unread = await findUnreadChatRows(page);
  console.log(`📬 Unread chats found: ${unread.length}`);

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

  // 7️⃣ Process chats one by one
  for (let i = 0; i < unread.length; i++) {
    try {
      console.log(`➡️ Opening unread chat ${i + 1}/${unread.length}`);
      const row = unread[i];
      await row.click();
      await delay(1200);

      await reactToReelsInOpenChat(page, "❤️");
      await delay(800);
    } catch (e) {
      console.log(`⚠️ Could not process chat ${i + 1}: ${e.message}`);
    }
  }

  console.log("🎉 Done reacting to reels in unread chats.");
  // await browser.close();
})();