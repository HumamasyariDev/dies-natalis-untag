const https = require('https');

function postMultipart({ hostname, path, fieldName, extraFields = {}, buffer, filename }) {
  return new Promise((resolve, reject) => {
    const boundary = '----NodeFormBoundary' + Math.random().toString(36).substring(2);
    const chunks = [];
    for (const [k, v] of Object.entries(extraFields)) {
      chunks.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
    }
    chunks.push(
      Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${fieldName}"; filename="${filename}"\r\nContent-Type: image/jpeg\r\n\r\n`),
      buffer,
      Buffer.from(`\r\n--${boundary}--\r\n`),
    );
    const postData = Buffer.concat(chunks);

    const req = https.request({
      hostname,
      port: 443,
      path,
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': postData.length,
        'User-Agent': 'Mozilla/5.0',
      },
      timeout: 12000,
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ statusCode: res.statusCode, body: data }));
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error(`${hostname} timeout`)); });
    req.write(postData);
    req.end();
  });
}

async function uploadToCatbox(buffer, filename) {
  const { statusCode, body } = await postMultipart({
    hostname: 'catbox.moe',
    path: '/user/api.php',
    fieldName: 'fileToUpload',
    extraFields: { reqtype: 'fileupload' },
    buffer,
    filename,
  });
  const trimmed = body.trim();
  if (statusCode === 200 && trimmed.startsWith('https://')) return trimmed;
  throw new Error(`Catbox error (${statusCode}): ${trimmed}`);
}

async function uploadToTmpfiles(buffer, filename) {
  const { body } = await postMultipart({
    hostname: 'tmpfiles.org',
    path: '/api/v1/upload',
    fieldName: 'file',
    buffer,
    filename,
  });
  const json = JSON.parse(body);
  if (json.status === 'success' && json.data && json.data.url) {
    return json.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
  }
  throw new Error('Tmpfiles error: ' + body);
}

/** Upload photo buffer to Catbox with Tmpfiles fallback. */
async function uploadPhotoToCloud(buffer, filename) {
  try {
    return await uploadToCatbox(buffer, filename);
  } catch (err1) {
    console.warn(`[Cloud Storage] Catbox fallback (${err1.message}), mencoba Tmpfiles...`);
    try {
      return await uploadToTmpfiles(buffer, filename);
    } catch (err2) {
      console.error(`[Cloud Storage] Semua cloud uploader gagal: ${err2.message}`);
      return null;
    }
  }
}

module.exports = { uploadPhotoToCloud };
