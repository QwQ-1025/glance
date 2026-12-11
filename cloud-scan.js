(() => {
  function endpoint() {
    if (!window.GLANCE_SCAN_URL) return null;
    try {
      const url = new URL(window.GLANCE_SCAN_URL, location.href);
      if (url.protocol === 'https:' ||
          (url.origin === location.origin && url.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname))) return url;
    } catch { /* Configuration unavailable. */ }
    return null;
  }
  async function asJpeg(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const scale = Math.min(1, 960 / Math.max(img.naturalWidth,img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(scale * img.naturalWidth));
      canvas.height = Math.max(1, Math.round(scale * img.naturalHeight));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.78);
    } finally { URL.revokeObjectURL(url); }
  }
  async function scan(file, code, signal) {
    const url = endpoint();
    if (!url) throw Error('DeepSeek is not connected here. Use the on-device scan.');
    const headers = {'Content-Type':'application/json'};
    if (code.trim()) headers['X-Glance-Code'] = code.trim();
    const image = await asJpeg(file);
    const response = await fetch(url, {method:'POST',headers,body:JSON.stringify({image}),signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) throw Error('The team code was not accepted. Ask the project owner for the code.');
      if (response.status === 429) throw Error('Too many scans. Try again later or use the on-device scan.');
      if (response.status === 503) throw Error('Cloud scanning is not available yet. Use the on-device scan.');
      throw Error('Cloud scanning could not finish. Try the on-device scan or enter the food by hand.');
    }
    const result = await response.json();
    if (!Array.isArray(result.foods)) throw Error('No usable food suggestions were returned.');
    return result.foods;
  }
  window.GlanceCloud = {endpoint, scan};
})();
