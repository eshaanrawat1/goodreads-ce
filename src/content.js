(function init() {
  // Content script intentionally lightweight. Background script requests data on demand.
})();

function normalizeText(input) {
  if (!input) return "";
  return input.replace(/\s+/g, " ").trim();
}

function textOf(selectors) {
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (!el) continue;
    const value = normalizeText(el.textContent || "");
    if (value) return value;
  }
  return "";
}

function attrOf(selectors, attr) {
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (!el) continue;
    const value = normalizeText(el.getAttribute(attr) || "");
    if (value) return value;
  }
  return "";
}

function parseNumberFromText(input) {
  if (!input) return "";
  const cleaned = input.replace(/,/g, "");
  const match = cleaned.match(/[0-9]+(\.[0-9]+)?/);
  return match ? match[0] : "";
}

function parseRatingCount(input) {
  if (!input) return "";
  return input
    .replace(/ratings?/i, "")
    .replace(/,/g, "")
    .trim();
}

function parseTotalPages(pagesFormat) {
  if (!pagesFormat) return "";
  const match = pagesFormat.match(/([0-9][0-9,]*)\s+pages?/i);
  return match ? match[1].replace(/,/g, "") : "";
}

function pickBookCoverImage() {
  // Prefer cover image from the main book cover card in the page header/columns.
  const direct = attrOf(
    [
      ".BookPage__bookCover img.ResponsiveImage",
      "img[data-testid='bookCover']",
      "#coverImage"
    ],
    "src"
  );

  if (direct) return direct;

  const srcSet = attrOf([".BookPage__bookCover img.ResponsiveImage"], "srcset");
  if (!srcSet) return "";

  const first = srcSet.split(",")[0]?.trim().split(" ")[0];
  return first || "";
}

function pickBookDescription() {
  // Limit to the book metadata description region to avoid author/about text collisions.
  const container = document.querySelector("[data-testid='description'] [data-testid='contentContainer']");
  return normalizeText(container?.textContent || "");
}

function pickGenres() {
  const nodes = document.querySelectorAll("[data-testid='genresList'] .Button__labelItem");
  const out = [];
  for (const node of nodes) {
    const text = normalizeText(node.textContent || "");
    if (!text || text === "...more") continue;
    out.push(text);
  }
  return [...new Set(out)];
}

function extractUidFromUrl(url) {
  const match = url.match(/\/book\/show\/(\d+)/);
  return match ? match[1] : "";
}

function scrapeGoodreadsBookPage() {
  const title = textOf(["h1[data-testid='bookTitle']", "h1#bookTitle"]);

  const author = textOf([
    ".BookPageMetadataSection__contributor [data-testid='name']",
    ".ContributorLink__name[data-testid='name']"
  ]);

  const ratingValue = textOf([
    ".BookPageMetadataSection__ratingStats .RatingStatistics__rating",
    "[data-testid='averageRating']"
  ]);

  const ratingCountRaw = textOf([
    ".BookPageMetadataSection__ratingStats [data-testid='ratingsCount']",
    "span[data-testid='ratingsCount']"
  ]);

  const reviewsCountRaw = textOf([
    ".BookPageMetadataSection__ratingStats [data-testid='reviewsCount']",
    "span[data-testid='reviewsCount']"
  ]);

  const series = textOf([
    ".BookPageTitleSection__title h3[aria-label*='series']",
    ".BookPageTitleSection__title h3 a[href*='/series/']"
  ]);

  const coverImage = pickBookCoverImage();
  const description = pickBookDescription();
  const genres = pickGenres();

  const pagesFormat = textOf(["[data-testid='pagesFormat']"]);
  const publicationInfo = textOf(["[data-testid='publicationInfo']"]);
  const totalPages = parseTotalPages(pagesFormat);

  const ratingsCount = parseRatingCount(ratingCountRaw);
  const reviewsCount = parseNumberFromText(reviewsCountRaw);
  const uid = extractUidFromUrl(window.location.href);

  return {
    title,
    author,
    series,
    ratingValue: parseNumberFromText(ratingValue),
    ratingCount: ratingsCount,
    reviewsCount,
    coverImage,
    description,
    genres: genres.join(", "),
    pagesFormat,
    totalPages,
    publicationInfo,
    goodreadsUrl: window.location.href,
    uid,
    scrapedAt: new Date().toISOString()
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "SCRAPE_GOODREADS") {
    try {
      const data = scrapeGoodreadsBookPage();
      sendResponse({ ok: true, data });
    } catch (error) {
      sendResponse({
        ok: false,
        error: error instanceof Error ? error.message : String(error)
      });
    }
    return true;
  }

  return false;
});
