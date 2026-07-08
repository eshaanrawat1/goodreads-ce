import {
  DEFAULT_SETTINGS,
  normalizeFileName,
  fillTemplate,
  buildObsidianNewUri
} from "./shared.js";

async function getSettings() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored };
}

async function getActiveGoodreadsTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url) {
    throw new Error("No active tab found.");
  }

  if (!tab.url.includes("goodreads.com/book/")) {
    throw new Error("Open a Goodreads book page first.");
  }

  return tab;
}

async function scrapeFromTab(tabId) {
  const response = await chrome.tabs.sendMessage(tabId, { type: "SCRAPE_GOODREADS" });
  if (!response?.ok) {
    throw new Error(response?.error || "Failed to scrape Goodreads page.");
  }
  return response.data;
}

async function createObsidianUri(scraped) {
  const settings = await getSettings();

  const fileName = `${normalizeFileName(scraped.title)}.md`;
  const filePath = `${settings.noteFolder.replace(/\/$/, "")}/${fileName}`;
  const content = fillTemplate(settings.noteTemplate, scraped);

  return buildObsidianNewUri({
    vault: settings.vault,
    file: filePath,
    content,
    overwrite: settings.overwrite,
    silent: settings.silent
  });
}

async function sendBookToObsidian() {
  const tab = await getActiveGoodreadsTab();
  const scraped = await scrapeFromTab(tab.id);
  const uri = await createObsidianUri(scraped);

  await chrome.tabs.create({ url: uri });

  return {
    scraped,
    uri
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "RUN_EXPORT") {
    sendBookToObsidian()
      .then((result) => sendResponse({ ok: true, ...result }))
      .catch((error) => {
        sendResponse({
          ok: false,
          error: error instanceof Error ? error.message : String(error)
        });
      });

    return true;
  }

  if (message?.type === "GET_SETTINGS") {
    getSettings()
      .then((settings) => sendResponse({ ok: true, settings }))
      .catch((error) =>
        sendResponse({
          ok: false,
          error: error instanceof Error ? error.message : String(error)
        })
      );

    return true;
  }

  if (message?.type === "SAVE_SETTINGS") {
    const payload = message.payload || {};
    chrome.storage.sync
      .set(payload)
      .then(() => sendResponse({ ok: true }))
      .catch((error) =>
        sendResponse({
          ok: false,
          error: error instanceof Error ? error.message : String(error)
        })
      );

    return true;
  }

  return false;
});
