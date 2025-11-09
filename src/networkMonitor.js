const { execSync, exec } = require('child_process');
const os = require('os');

class NetworkMonitor {
  constructor() {
    this.previousBytes = { sent: 0, received: 0 };
    this.currentStats = {
      downloadSpeed: 0, // Mbps
      uploadSpeed: 0,   // Mbps
      isConnected: false,
      connectionName: '',
      signalStrength: 0,
      ssid: '',
      latency: 0
    };
    this.connectionHistory = [];
    this.lastConnectionState = null;
    this.monitoringInterval = null;
    this.lastUpdateTime = Date.now();
  }

  start() {
    this.updateNetworkStats();
    this.monitoringInterval = setInterval(() => {
      this.updateNetworkStats();
    }, 250);
  }

  stop() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  updateNetworkStats() {
    try {
      // Get WiFi connection status
      this.updateWiFiStatus();

      // Get bandwidth stats
      this.updateBandwidthStats();

      // Track connection state changes
      this.trackConnectionChanges();
    } catch (error) {
      console.error('Error updating network stats:', error);
    }
  }

  updateWiFiStatus() {
    try {
      // Get WiFi interface status using netsh (Windows)
      const wifiInfo = execSync('netsh wlan show interfaces', { encoding: 'utf8' });

      // Check if connected
      this.currentStats.isConnected = wifiInfo.includes('State') && wifiInfo.includes('connected');

      if (this.currentStats.isConnected) {
        // Extract SSID
        const ssidMatch = wifiInfo.match(/SSID\s+:\s+(.+)/);
        if (ssidMatch) {
          this.currentStats.ssid = ssidMatch[1].trim();
        }

        // Extract signal strength
        const signalMatch = wifiInfo.match(/Signal\s+:\s+(\d+)%/);
        if (signalMatch) {
          this.currentStats.signalStrength = parseInt(signalMatch[1]);
        }

        // Extract connection name
        const nameMatch = wifiInfo.match(/Name\s+:\s+(.+)/);
        if (nameMatch) {
          this.currentStats.connectionName = nameMatch[1].trim();
        }

        // Measure latency (ping to gateway)
        this.measureLatency();
      } else {
        this.currentStats.ssid = '';
        this.currentStats.signalStrength = 0;
        this.currentStats.connectionName = '';
        this.currentStats.latency = 0;
      }
    } catch (error) {
      this.currentStats.isConnected = false;
      console.error('Error getting WiFi status:', error.message);
    }
  }

  measureLatency() {
    try {
      // Get default gateway
      const routeInfo = execSync('ipconfig | findstr /i "Default Gateway"', { encoding: 'utf8' });
      const gatewayMatch = routeInfo.match(/(\d+\.\d+\.\d+\.\d+)/);

      if (gatewayMatch) {
        const gateway = gatewayMatch[1];
        // Ping with 1 packet, 1 second timeout
        exec(`ping -n 1 -w 1000 ${gateway}`, (error, stdout) => {
          if (!error) {
            const latencyMatch = stdout.match(/Average = (\d+)ms/);
            if (latencyMatch) {
              this.currentStats.latency = parseInt(latencyMatch[1]);
            }
          }
        });
      }
    } catch (error) {
      // Latency measurement failed, keep previous value
    }
  }

  updateBandwidthStats() {
    try {
      const networkInterfaces = os.networkInterfaces();
      let totalBytesSent = 0;
      let totalBytesReceived = 0;

      // Get network statistics from PowerShell
      const stats = execSync(
        'powershell "Get-NetAdapterStatistics | Where-Object {$_.Name -like \'*Wi-Fi*\' -or $_.Name -like \'*Wireless*\'} | Select-Object -First 1 | ForEach-Object { Write-Output ($_.SentBytes.ToString() + \',\' + $_.ReceivedBytes.ToString()) }"',
        { encoding: 'utf8' }
      ).trim();

      if (stats && stats.includes(',')) {
        const [sent, received] = stats.split(',').map(s => parseInt(s.trim()));
        totalBytesSent = sent || 0;
        totalBytesReceived = received || 0;
      }

      // Calculate speed in Mbps
      const currentTime = Date.now();
      const timeDelta = (currentTime - this.lastUpdateTime) / 1000; // Convert to seconds

      if (this.previousBytes.sent > 0 && timeDelta > 0) {
        const bytesSentDelta = totalBytesSent - this.previousBytes.sent;
        const bytesReceivedDelta = totalBytesReceived - this.previousBytes.received;

        // Convert bytes/sec to Mbps (megabits per second)
        this.currentStats.uploadSpeed = Math.max(0, (bytesSentDelta / timeDelta) * 8 / 1000000);
        this.currentStats.downloadSpeed = Math.max(0, (bytesReceivedDelta / timeDelta) * 8 / 1000000);
      }

      this.previousBytes = { sent: totalBytesSent, received: totalBytesReceived };
      this.lastUpdateTime = currentTime;
    } catch (error) {
      console.error('Error getting bandwidth stats:', error.message);
      // Keep previous values on error
    }
  }

  trackConnectionChanges() {
    const currentState = this.currentStats.isConnected;

    if (this.lastConnectionState !== null && this.lastConnectionState !== currentState) {
      const event = {
        timestamp: new Date().toISOString(),
        type: currentState ? 'connected' : 'disconnected',
        ssid: this.currentStats.ssid,
        signalStrength: this.currentStats.signalStrength
      };

      this.connectionHistory.unshift(event);

      // Keep only last 100 events
      if (this.connectionHistory.length > 100) {
        this.connectionHistory = this.connectionHistory.slice(0, 100);
      }

      console.log(`WiFi ${event.type}:`, event);
    }

    this.lastConnectionState = currentState;
  }

  getStats() {
    return {
      ...this.currentStats,
      timestamp: Date.now()
    };
  }

  getConnectionHistory() {
    return this.connectionHistory;
  }
}

module.exports = NetworkMonitor;
