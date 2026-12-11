// The public app and the local preview use the same scan protocol.
window.GLANCE_SCAN_URL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  ? new URL('/scan', location.origin).href
  : 'https://glance-food-scan-qwq-1025.morning-sentinel.workers.dev/scan';
