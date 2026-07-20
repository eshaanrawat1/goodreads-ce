# Goodreads to Obsidian Chrome Extension

A Chrome extension that scrapes book data from Goodreads to your Obsidian vault via URI schems.

## Installation

**Requirements: Chrome 88+ (Manifest V3)**

1. Clone this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable Developer mode
4. Click "Load unpacked" and select this folder

**To reload after local development:**

1. Go to `chrome://extensions`
2. Click the refresh arrow on the Chrome Extension card
3. Hard-refresh Goodreads (`Cmd+Shift+R` / `Ctrl+Shift+R`)

## Features

- **Scrape book data**: Send customizable book metadata directly from Goodreads to Obsidian
- **No filesystem access**: Uses Obsidian's URI scheme for secure, permission-free operation
- **Flexible organization**: Specify target folders within your vault

## Usage

Use these placeholders in your template:

- `{{title}}` - Book title
- `{{uid}}` - Goodreads book ID
- `{{author}}` - Author name
- `{{series}}` - Series name (if applicable)
- `{{ratingValue}}` - Average rating (e.g., "4.5")
- `{{ratingCount}}` - Number of ratings
- `{{reviewsCount}}` - Number of reviews
- `{{coverImage}}` - URL to book cover image
- `{{description}}` - Book description
- `{{genres}}` - Comma-separated genre list
- `{{pagesFormat}}` - Page count format (e.g., "350 pages")
- `{{totalPages}}` - Numeric page count
- `{{publicationInfo}}` - Publication details
- `{{goodreadsUrl}}` - Link to Goodreads page
- `{{scrapedAt}}` - Timestamp of data extraction

Example Template:
![alt text](<images/template.png>)


## Arch
![alt text](<images/arch.png>)


The extension operates through three main components:

1. **Content Script**: Runs on Goodreads pages to scrape book metadata from the DOM
2. **Background Service**: Processes the scraped data and applies your template
3. **Obsidian URI**: Uses `obsidian://new` protocol to create notes without direct filesystem access



### Obsidian URI Scheme

The extension constructs URIs in this format:

```
obsidian://new?vault=<vault>&file=<filename>&content=<markdown>&overwrite=true&silent=true
```

- `vault`: Target vault name or ID
- `file`: Note filename (defaults to book title)
- `content`: Full markdown content with template variables replaced
- `overwrite`: Replaces existing notes with the same filename
- `silent`: Opens Obsidian without switching focus

## Permissions

The extension requires:

- **storage**: Saves your configuration (vault, folder, template)
- **tabs**: Accesses the current Goodreads page to scrape data

No filesystem permissions are needed, all data transfer happens through Obsidian's URI scheme.
