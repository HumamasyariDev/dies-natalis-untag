const CLOUD_SCAN_URL = process.env.CLOUD_SCAN_URL || 'https://digital-plum-ftdtrsmm.edgeone.dev/scan.html';

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const host = req.headers.host || '';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const scanUrl = host ? `${proto}://${host}/scan.html` : CLOUD_SCAN_URL;

  res.status(200).json({
    status: 'online',
    cloudScanUrl: scanUrl,
    tunnelUrl: null,
    localIps: [],
    port: 443,
    timestamp: Date.now(),
  });
};
