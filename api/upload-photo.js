const { uploadPhotoToCloud } = require('../lib/cloud-upload');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    const data = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const id = (data.id || 'photo_' + Date.now()).replace(/[^a-zA-Z0-9_-]/g, '_');
    const photoStr = data.photo || '';

    if (!photoStr) {
      res.status(400).json({ error: 'No photo provided' });
      return;
    }

    const base64Data = photoStr.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const filename = `${id}.jpg`;
    const cloudUrl = await uploadPhotoToCloud(buffer, filename);

    res.status(200).json({
      success: true,
      filename,
      cloudUrl,
      url: cloudUrl,
      fullUrl: cloudUrl,
      localUrl: null,
    });
  } catch (err) {
    console.error('[Vercel Upload Error]', err);
    res.status(500).json({ error: 'Failed to process photo' });
  }
};
