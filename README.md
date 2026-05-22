# Temple Scheduler & Appointment Finder

A Chrome/Edge extension and data collection tool designed to find available temple appointments across multiple temples and dates.

## Project Structure

This repository is split into three main components:

1. **`extension/`**: The unpacked Chrome/Edge extension code. It includes the user interface, API requests to the Temple Ordinance Scheduling (TOS) endpoints, location/distance filtering (using the Haversine formula), and a content script that injects a banner with selection details on the official booking page to streamline checkout.
2. **`scripts/`**: Node.js utility scripts for fetching temple coordinates, compiling datasets, and generating assets:
   - `fetch-coordinates.js`: Queries the official maps service to gather location data.
   - `add-utah-coordinates.js`: Enriches the dataset with precise coordinates for Utah temples.
   - `build-temple-data.js`: Merges raw temple listings with coordinate clusters.
   - `generate-icons.js`: Automatically outputs the required PNG extension icons using `sharp`.
3. **`data/`**: Raw and processed JSON datasets containing operating temple information and geographical coordinate mappings.

## Extension Installation

For detailed setup, installation, and user instructions, please refer to the [Extension README](file:///extension/README.md).

## Utility Scripts Setup

To run the utility scripts in the `scripts/` directory:

1. Install the required Node.js dependencies:
   ```bash
   npm install
   ```

2. Generate extension icons automatically:
   ```bash
   npm run generate-icons
   ```

3. Update/build temple coordinate datasets:
   ```bash
   npm run fetch-coords
   npm run add-utah-coords
   npm run build-data
   ```

## Disclaimer

This extension is not affiliated with or endorsed by The Church of Jesus Christ of Latter-day Saints.
