export const DEFAULT_SETTINGS = {
  vault: "",
  noteFolder: "Books/Goodreads",
  noteTemplate: [
    "---",
    "status: reading",
    "uid: \"{{uid}}\"",
    "author: \"[[{{author}}]]\"",
    "total_pages: \"{{totalPages}}\"",
    "current_page: ",
    "start_date: ",
    "completed_date: ",
    "image: \"{{coverImage}}\"",
    "rating_value: \"{{ratingValue}}\"",
    "rating_count: \"{{ratingCount}}\"",
    "review_count: \"{{reviewsCount}}\"",
    "genres: \"{{genres}}\"",
    "---",
    "",
    "## Description",
    "",
    "{{description}}",
    "",
    "## Notes",
    ""
  ].join("\n"),
  overwrite: false,
  silent: true
};

export function normalizeFileName(input) {
  return (input || "Untitled")
    .replace(/[\\/:*?"<>|#^\[\]]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function fillTemplate(template, data) {
  return template.replace(/{{\s*([a-zA-Z0-9_]+)\s*}}/g, (_, key) => {
    const value = data[key];
    return value == null ? "" : String(value);
  });
}

export function buildObsidianNewUri({ vault, file, content, overwrite, silent }) {
  const params = [];
  const add = (key, value) => {
    if (value == null || value === "") return;
    params.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  };

  add("vault", vault);
  add("file", file);
  add("content", content);

  if (overwrite) add("overwrite", "true");
  if (silent) add("silent", "true");

  return `obsidian://new?${params.join("&")}`;
}
