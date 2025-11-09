const { ipcRenderer } = require('electron');
const React = window.React;
const ReactDOM = window.ReactDOM;

// Network Monitor App Component
class NetworkMonitorApp extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      stats: {
        downloadSpeed: 0,
        uploadSpeed: 0,
        isConnected: false,
        connectionName: '',
        signalStrength: 0,
        ssid: '',
        latency: 0
      },
      connectionHistory: [],
      downloadHistory: [],
      uploadHistory: [],
      maxDataPoints: 60 // Show last 15 seconds (60 points * 0.25s)
    };

    this.downloadChart = null;
    this.uploadChart = null;
  }

  componentDidMount() {
    // Listen for network stats updates
    ipcRenderer.on('network-stats', (event, stats) => {
      this.updateStats(stats);
    });

    // Load connection history
    this.loadConnectionHistory();

    // Initialize charts
    setTimeout(() => {
      this.initializeCharts();
    }, 100);
  }

  componentWillUnmount() {
    ipcRenderer.removeAllListeners('network-stats');
    if (this.downloadChart) this.downloadChart.destroy();
    if (this.uploadChart) this.uploadChart.destroy();
  }

  async loadConnectionHistory() {
    const history = await ipcRenderer.invoke('get-connection-history');
    this.setState({ connectionHistory: history });
  }

  updateStats(stats) {
    const { downloadHistory, uploadHistory, maxDataPoints } = this.state;

    // Update history arrays
    const newDownloadHistory = [...downloadHistory, stats.downloadSpeed];
    const newUploadHistory = [...uploadHistory, stats.uploadSpeed];

    // Keep only last maxDataPoints
    if (newDownloadHistory.length > maxDataPoints) {
      newDownloadHistory.shift();
    }
    if (newUploadHistory.length > maxDataPoints) {
      newUploadHistory.shift();
    }

    this.setState({
      stats,
      downloadHistory: newDownloadHistory,
      uploadHistory: newUploadHistory
    });

    // Update charts
    this.updateCharts();

    // Reload connection history periodically
    if (Math.random() < 0.01) { // ~1% chance each update (every few seconds)
      this.loadConnectionHistory();
    }
  }

  initializeCharts() {
    const commonOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 0
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          },
          ticks: {
            color: '#a0a0a0',
            callback: function(value) {
              return value.toFixed(2);
            }
          }
        },
        x: {
          display: false
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          enabled: true,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 12,
          titleColor: '#fff',
          bodyColor: '#fff',
          callbacks: {
            label: function(context) {
              return context.parsed.y.toFixed(2) + ' Mbps';
            }
          }
        }
      }
    };

    // Download Chart
    const downloadCtx = document.getElementById('downloadChart');
    if (downloadCtx) {
      this.downloadChart = new Chart(downloadCtx, {
        type: 'line',
        data: {
          labels: Array(this.state.maxDataPoints).fill(''),
          datasets: [{
            label: 'Download',
            data: this.state.downloadHistory,
            borderColor: 'rgb(102, 126, 234)',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0
          }]
        },
        options: {
          ...commonOptions,
          scales: {
            ...commonOptions.scales,
            y: {
              ...commonOptions.scales.y,
              title: {
                display: true,
                text: 'Mbps',
                color: '#a0a0a0'
              }
            }
          }
        }
      });
    }

    // Upload Chart
    const uploadCtx = document.getElementById('uploadChart');
    if (uploadCtx) {
      this.uploadChart = new Chart(uploadCtx, {
        type: 'line',
        data: {
          labels: Array(this.state.maxDataPoints).fill(''),
          datasets: [{
            label: 'Upload',
            data: this.state.uploadHistory,
            borderColor: 'rgb(240, 147, 251)',
            backgroundColor: 'rgba(240, 147, 251, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0
          }]
        },
        options: {
          ...commonOptions,
          scales: {
            ...commonOptions.scales,
            y: {
              ...commonOptions.scales.y,
              title: {
                display: true,
                text: 'Mbps',
                color: '#a0a0a0'
              }
            }
          }
        }
      });
    }
  }

  updateCharts() {
    if (this.downloadChart) {
      this.downloadChart.data.datasets[0].data = this.state.downloadHistory;
      this.downloadChart.update('none'); // Update without animation for smooth real-time updates
    }

    if (this.uploadChart) {
      this.uploadChart.data.datasets[0].data = this.state.uploadHistory;
      this.uploadChart.update('none');
    }
  }

  formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  }

  render() {
    const { stats, connectionHistory } = this.state;

    return React.createElement('div', { className: 'app-container' },
      // Header
      React.createElement('div', { className: 'header' },
        React.createElement('h1', null, '📡 WiFi Network Monitor'),
        React.createElement('div', { className: 'connection-status' },
          React.createElement('div', {
            className: `status-indicator ${stats.isConnected ? 'connected' : 'disconnected'}`
          }),
          React.createElement('div', { className: 'status-text' },
            stats.isConnected
              ? `Connected to ${stats.ssid || 'Network'}`
              : 'Disconnected'
          )
        )
      ),

      // Main Content
      React.createElement('div', { className: 'main-content' },
        // Left Column - Charts and Stats
        React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '20px' } },
          // Stats Grid
          React.createElement('div', { className: 'stats-grid' },
            // Download Speed
            React.createElement('div', { className: 'stat-card' },
              React.createElement('div', { className: 'stat-label' }, '⬇ Download Speed'),
              React.createElement('div', null,
                React.createElement('span', { className: 'stat-value download' },
                  stats.downloadSpeed.toFixed(2)
                ),
                React.createElement('span', { className: 'stat-unit' }, 'Mbps')
              ),
              React.createElement('div', { className: 'stat-info' }, 'Real-time bandwidth')
            ),

            // Upload Speed
            React.createElement('div', { className: 'stat-card' },
              React.createElement('div', { className: 'stat-label' }, '⬆ Upload Speed'),
              React.createElement('div', null,
                React.createElement('span', { className: 'stat-value upload' },
                  stats.uploadSpeed.toFixed(2)
                ),
                React.createElement('span', { className: 'stat-unit' }, 'Mbps')
              ),
              React.createElement('div', { className: 'stat-info' }, 'Real-time bandwidth')
            ),

            // Signal Strength
            React.createElement('div', { className: 'stat-card' },
              React.createElement('div', { className: 'stat-label' }, '📶 Signal Strength'),
              React.createElement('div', null,
                React.createElement('span', { className: 'stat-value signal' },
                  stats.signalStrength
                ),
                React.createElement('span', { className: 'stat-unit' }, '%')
              ),
              React.createElement('div', { className: 'stat-info' },
                stats.signalStrength >= 80 ? 'Excellent' :
                stats.signalStrength >= 60 ? 'Good' :
                stats.signalStrength >= 40 ? 'Fair' : 'Poor'
              )
            ),

            // Latency
            React.createElement('div', { className: 'stat-card' },
              React.createElement('div', { className: 'stat-label' }, '⚡ Latency'),
              React.createElement('div', null,
                React.createElement('span', { className: 'stat-value latency' },
                  stats.latency
                ),
                React.createElement('span', { className: 'stat-unit' }, 'ms')
              ),
              React.createElement('div', { className: 'stat-info' }, 'Ping to gateway')
            )
          ),

          // Download Chart
          React.createElement('div', { className: 'chart-container', style: { flex: 1 } },
            React.createElement('h3', null, '📊 Download Speed Over Time'),
            React.createElement('div', { className: 'chart-wrapper' },
              React.createElement('canvas', { id: 'downloadChart' })
            )
          ),

          // Upload Chart
          React.createElement('div', { className: 'chart-container', style: { flex: 1 } },
            React.createElement('h3', null, '📊 Upload Speed Over Time'),
            React.createElement('div', { className: 'chart-wrapper' },
              React.createElement('canvas', { id: 'uploadChart' })
            )
          )
        ),

        // Right Column - Connection History
        React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '20px' } },
          // Network Info
          React.createElement('div', { className: 'network-info' },
            React.createElement('h3', null, '🔧 Network Details'),
            React.createElement('div', { className: 'info-row' },
              React.createElement('div', { className: 'info-label' }, 'SSID'),
              React.createElement('div', { className: 'info-value' }, stats.ssid || 'N/A')
            ),
            React.createElement('div', { className: 'info-row' },
              React.createElement('div', { className: 'info-label' }, 'Adapter'),
              React.createElement('div', { className: 'info-value' }, stats.connectionName || 'N/A')
            ),
            React.createElement('div', { className: 'info-row' },
              React.createElement('div', { className: 'info-label' }, 'Status'),
              React.createElement('div', { className: 'info-value' },
                stats.isConnected ? '✅ Connected' : '❌ Disconnected'
              )
            )
          ),

          // Connection History
          React.createElement('div', { className: 'connection-history', style: { flex: 1 } },
            React.createElement('h3', null, '📜 Connection History'),
            React.createElement('div', { className: 'history-list' },
              connectionHistory.length > 0
                ? connectionHistory.map((event, index) =>
                    React.createElement('div', {
                      key: index,
                      className: `history-item ${event.type}`
                    },
                      React.createElement('div', { className: 'history-time' },
                        this.formatTime(event.timestamp)
                      ),
                      React.createElement('div', { className: 'history-event' },
                        event.type === 'connected' ? '🟢 Connected' : '🔴 Disconnected'
                      ),
                      event.ssid && React.createElement('div', { className: 'history-details' },
                        `SSID: ${event.ssid}${event.signalStrength ? ` (${event.signalStrength}%)` : ''}`
                      )
                    )
                  )
                : React.createElement('div', { className: 'no-history' },
                    'No connection events yet. Events will appear here when your WiFi connects or disconnects.'
                  )
            )
          )
        )
      )
    );
  }
}

// Render the app
ReactDOM.render(
  React.createElement(NetworkMonitorApp),
  document.getElementById('root')
);
