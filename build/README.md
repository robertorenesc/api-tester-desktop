# Build Assets

This folder contains build assets for the Electron application.

## Required Icons

To build installers for different platforms, you'll need to add the following icon files:

### macOS
- `icon.icns` - macOS app icon
  - Can be generated from a 1024x1024 PNG using tools like:
    - [electron-icon-builder](https://www.npmjs.com/package/electron-icon-builder)
    - [png2icons](https://www.npmjs.com/package/png2icons)
    - Online tools like [iConvert Icons](https://iconverticons.com/online/)

### Windows
- `icon.ico` - Windows app icon
  - Should include multiple sizes: 16x16, 24x24, 32x32, 48x48, 64x64, 128x128, 256x256
  - Can be generated from a 256x256 PNG using:
    - [electron-icon-builder](https://www.npmjs.com/package/electron-icon-builder)
    - [png2icons](https://www.npmjs.com/package/png2icons)
    - Online tools like [iConvert Icons](https://iconverticons.com/online/)

### Linux
- `icon.png` - Linux app icon
  - Recommended size: 512x512 or 1024x1024 PNG
  - Should have transparency if needed

## Quick Setup

If you have a high-resolution PNG (1024x1024 recommended), you can generate all icons using:

```bash
npm install -g electron-icon-builder
electron-icon-builder --input=./path/to/your/icon.png --output=./build --flatten
```

Or use this npm package:

```bash
npx electron-icon-builder --input=./path/to/your/icon.png --output=./build --flatten
```

## Current Files
- `entitlements.mac.plist` - macOS entitlements for security permissions
