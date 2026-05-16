# Temple Appointment Finder - Chrome Extension

A Chrome/Edge extension to find available temple appointments across multiple temples and dates.

## Installation

1. **Create Icon Files**: You need to create icon files before loading the extension. Create three PNG files in the `icons/` directory:
   - `icon16.png` (16x16 pixels)
   - `icon48.png` (48x48 pixels)
   - `icon128.png` (128x128 pixels)

   You can use any image editor or online tool to create these. Suggested icon: A simple temple silhouette or calendar icon.

2. **Load Extension in Chrome**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `extension` directory
   - The extension icon should appear in your browser toolbar

3. **Load Extension in Edge**:
   - Open Edge and navigate to `edge://extensions/`
   - Enable "Developer mode" (toggle in bottom left)
   - Click "Load unpacked"
   - Select the `extension` directory
   - The extension icon should appear in your browser toolbar

## Usage

1. Click the extension icon in your browser toolbar
2. Choose your location method (use current location or enter manually)
3. Select search parameters:
   - Distance radius (how far to search)
   - Date range (how many days ahead)
   - Ordinance type
   - Gender
   - Include spouse option
4. Click "Search Temples"
5. View results showing available appointments by date
6. Click on any available date to open the official booking page

## Features

- **Multi-Temple Search**: Query multiple temples at once
- **Geolocation Support**: Automatically find temples near you
- **Distance Filtering**: Search within 10-250 miles
- **Date Range Search**: Check availability for next 7-30 days
- **Real-time Results**: See appointments as they load
- **Direct Booking**: Click to open official booking page

## Notes

- You must be logged in to tos.churchofjesuschrist.org for the extension to work
- The extension uses your existing authentication session
- Data is fetched directly from the official TOS API
- 179 operating temples included with coordinate data

## Development

- `manifest.json`: Extension configuration
- `popup.html/css/js`: Main UI and logic
- `geo-service.js`: Distance calculations (Haversine formula)
- `api-service.js`: TOS API integration
- `background.js`: Service worker for background tasks
- `data/temples.json`: Complete temple dataset (384 temples)

## Disclaimer

This extension is not affiliated with or endorsed by The Church of Jesus Christ of Latter-day Saints.
