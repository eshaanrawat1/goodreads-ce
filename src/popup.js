import { DEFAULT_SETTINGS } from "./shared.js";

const els = {
  vault: document.getElementById("vault"),
  noteFolder: document.getElementById("noteFolder"),
  noteTemplate: document.getElementById("noteTemplate"),
  overwrite: document.getElementById("overwrite"),
  silent: document.getElementById("silent"),
  save: document.getElementById("save"),
  reset: document.getElementById("reset"),
  send: document.getElementById("send"),
  status: document.getElementById("status")
};

function setStatus(message, isError = false) {
  els.status.textContent = message;
  els.status.style.color = isError ? "#b00020" : "#2f6d32";
}

function getFormPayload() {
  return {
    vault: els.vault.value.trim(),
    noteFolder: els.noteFolder.value.trim(),
    noteTemplate: els.noteTemplate.value,
    overwrite: els.overwrite.checked,
    silent: els.silent.checked
  };
}

function applySettings(settings) {
  els.vault.value = settings.vault || "";
  els.noteFolder.value = settings.noteFolder || "";
  els.noteTemplate.value = settings.noteTemplate || "";
  els.overwrite.checked = Boolean(settings.overwrite);
  els.silent.checked = Boolean(settings.silent);
}

async function loadSettings() {
  const response = await chrome.runtime.sendMessage({ type: "GET_SETTINGS" });
  if (!response?.ok) {
    throw new Error(response?.error || "Failed to load settings.");
  }
  applySettings(response.settings);
}

async function saveSettings() {
  const payload = getFormPayload();
  const response = await chrome.runtime.sendMessage({ type: "SAVE_SETTINGS", payload });
  if (!response?.ok) {
    throw new Error(response?.error || "Failed to save settings.");
  }
}

async function runExport() {
  const response = await chrome.runtime.sendMessage({ type: "RUN_EXPORT" });
  if (!response?.ok) {
    throw new Error(response?.error || "Export failed.");
  }

  return response;
}

async function resetToDefaults() {
  const response = await chrome.runtime.sendMessage({
    type: "SAVE_SETTINGS",
    payload: { ...DEFAULT_SETTINGS }
  });

  if (!response?.ok) {
    throw new Error(response?.error || "Failed to reset settings.");
  }

  applySettings(DEFAULT_SETTINGS);
}

els.save.addEventListener("click", async () => {
  try {
    await saveSettings();
    setStatus("Settings saved.");
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
});

els.send.addEventListener("click", async () => {
  try {
    await saveSettings();
    const result = await runExport();
    setStatus(`Sent to Obsidian: ${result.scraped.title || "Untitled"}`);
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
});

els.reset.addEventListener("click", async () => {
  try {
    await resetToDefaults();
    setStatus("Settings reset to defaults.");
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
});

loadSettings().catch((error) => {
  setStatus(error.message || String(error), true);
});
