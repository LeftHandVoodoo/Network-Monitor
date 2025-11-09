# WiFi Network Monitor for Windows 11 Pro

A sleek, modern desktop application for monitoring WiFi network connections on Windows 11 Pro. Track bandwidth usage, detect disconnections, and monitor signal strength in real-time.

## Features

- **Real-time Bandwidth Monitoring**: Track download and upload speeds in Mbps with 250ms refresh rate
- **Connection Status Tracking**: Monitor WiFi connection status and detect disconnections instantly
- **Signal Strength Monitoring**: View current WiFi signal strength percentage
- **Latency Measurement**: Monitor ping latency to your network gateway
- **Connection History**: Track all connection and disconnection events with timestamps
- **Beautiful Modern UI**: Sleek dark theme with gradient accents and smooth animations
- **Real-time Charts**: Visualize bandwidth usage over time with Chart.js
- **Network Details**: View SSID, adapter name, and connection status

## Screenshots

The application features:
- 📊 Real-time bandwidth charts
- 📡 Connection status indicators
- 📶 Signal strength monitoring
- 📜 Connection event history
- ⚡ Latency tracking

## System Requirements

- Windows 11 Pro
- Node.js (v16 or higher)
- WiFi adapter

## Installation

1. Clone this repository:
   ```bash
   git clone <repository-url>
   cd Network-Monitor
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Running in Development Mode

```bash
npm start
```

### Building for Production

Build a Windows installer:
```bash
npm run build:win
```

The installer will be created in the `dist` folder.

## How It Works

### Network Monitoring

The application uses Windows-specific commands to gather network information:

- **WiFi Status**: Uses `netsh wlan show interfaces` to get connection status, SSID, and signal strength
- **Bandwidth Tracking**: Uses PowerShell `Get-NetAdapterStatistics` to track bytes sent/received
- **Latency**: Pings the default gateway using `ipconfig` and `ping` commands

### Data Collection

- Updates every 250ms for real-time monitoring
- Tracks the last 15 seconds of bandwidth data (60 data points)
- Maintains a history of up to 100 connection events
- Automatically detects and logs connection state changes

### UI Components

- **Header**: Shows app title and current connection status
- **Stats Cards**: Display current metrics (download, upload, signal, latency)
- **Bandwidth Charts**: Real-time line charts showing speed over time
- **Network Info Panel**: Displays detailed connection information
- **Connection History**: Chronological list of connection events

## Technology Stack

- **Electron**: Desktop application framework
- **React**: UI framework
- **Chart.js**: Real-time data visualization
- **Node.js**: Backend for network monitoring
- **Windows APIs**: Network interface monitoring via `netsh` and PowerShell

## Troubleshooting

### No bandwidth data showing
- Ensure you're connected to WiFi (not Ethernet)
- The app looks for adapters with "Wi-Fi" or "Wireless" in the name
- Check that you have proper permissions to run PowerShell commands

### Connection status not updating
- Verify that `netsh wlan` commands work in your command prompt
- Ensure WiFi adapter is enabled
- Run the app with administrator privileges if needed

### Charts not displaying
- Check browser console for errors (View > Toggle Developer Tools)
- Ensure Chart.js CDN is accessible

## Performance

- **Refresh Rate**: 250ms (4 updates per second)
- **Memory Usage**: ~100-150MB
- **CPU Usage**: <5% on modern systems
- **Data Retention**: Last 15 seconds of bandwidth data, 100 connection events

## Privacy

All data is processed locally on your machine. No data is sent to external servers.

## License

MIT License - Feel free to use and modify as needed.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Future Enhancements

Potential features to add:
- Export connection history to CSV
- Customizable alert thresholds
- Network quality scoring
- Multiple adapter support
- System tray integration
- Dark/light theme toggle
- Historical data persistence
