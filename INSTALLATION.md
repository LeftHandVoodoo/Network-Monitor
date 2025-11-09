# Installation Guide

## Prerequisites

Before installing the WiFi Network Monitor, ensure you have the following:

1. **Windows 11 Pro** - This application is specifically designed for Windows 11
2. **Node.js** - Version 16.x or higher
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

## Quick Start

### Step 1: Install Dependencies

Open PowerShell or Command Prompt in the project directory and run:

```bash
npm install
```

This will install all required packages:
- Electron (desktop framework)
- React (UI library)
- Chart.js (visualization)
- All development dependencies

### Step 2: Run the Application

Start the application in development mode:

```bash
npm start
```

The WiFi Network Monitor window should open automatically.

## Building for Distribution

To create a standalone Windows installer:

```bash
npm run build:win
```

The installer will be created in the `dist` folder. You can then:
1. Navigate to `dist/`
2. Run the `.exe` installer
3. Follow the installation wizard
4. Launch the app from the Start Menu

## Permissions

The application requires certain permissions to monitor network:

- **Network Information**: To read WiFi adapter status
- **PowerShell Execution**: To gather bandwidth statistics
- **Administrator Rights** (optional): For more detailed network information

If you encounter permission issues, try running the app as Administrator:
1. Right-click the app shortcut
2. Select "Run as administrator"

## Firewall Configuration

The app doesn't require any firewall configuration as it only monitors local network interfaces and doesn't make external connections.

## Uninstallation

To uninstall:
1. Open Windows Settings
2. Go to Apps > Installed apps
3. Find "WiFi Monitor"
4. Click the three dots and select "Uninstall"

## Troubleshooting Installation

### npm install fails

If `npm install` fails, try:
```bash
# Clear npm cache
npm cache clean --force

# Try installing again
npm install
```

### Electron fails to download

If Electron download fails:
```bash
# Set registry to npm
npm config set registry https://registry.npmjs.org/

# Install again
npm install
```

### Build fails

If the build process fails:
1. Ensure you have enough disk space (at least 500MB free)
2. Close any antivirus that might interfere with the build
3. Run PowerShell as Administrator
4. Try building again

## Development Mode

For developers who want to modify the app:

1. **Edit files** in the `src/` directory
2. **Restart the app** with `npm start` to see changes
3. **Debug** using Electron DevTools (View > Toggle Developer Tools)

## System Requirements

- **OS**: Windows 11 Pro (64-bit)
- **RAM**: 4GB minimum, 8GB recommended
- **Disk Space**: 200MB for installation
- **Network**: WiFi adapter required

## Support

For issues or questions:
1. Check the README.md troubleshooting section
2. Review the GitHub issues page
3. Create a new issue with detailed information about your problem
