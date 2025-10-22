# FaviCraft Chrome Extension

A lightweight Chrome extension version of FaviCraft for quick favicon generation.

## Features

- Quick favicon generation from browser
- Basic cropping and padding controls
- Transparent background support
- Direct link to full FaviCraft tool for advanced features

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked" and select this folder
4. The FaviCraft extension will appear in your browser toolbar

## Usage

1. Click the FaviCraft extension icon
2. Upload or drag & drop an image
3. Adjust cropping and padding settings
4. Download the generated favicon
5. For advanced features like AI background removal and batch processing, click "Open Full Tool"

## Files

- `manifest.json` - Extension configuration
- `popup.html` - Extension popup interface
- `popup.css` - Popup styling
- `popup.js` - Extension functionality
- `icons/` - Extension icons (you'll need to add these)

## Notes

- This is a simplified version of the full FaviCraft tool
- AI background removal requires the full web tool
- Batch processing is available in the full tool
- Update the domain in `popup.js` to point to your hosted FaviCraft tool
