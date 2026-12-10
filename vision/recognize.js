(() => {
  let worker, blobURL, nextID = 0;
  const requests = new Map();
  const packed = window.GLANCE_BUNDLE;
  function resetWorker(message) {
    if (worker) worker.terminate();
    worker = null;
    if (blobURL) URL.revokeObjectURL(blobURL);
    blobURL = null;
    for (const r of requests.values()) { clearTimeout(r.timer); r.reject(Error(message)); }
    requests.clear();
  }
  function decode(b64) {
    const s = atob(b64), out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out.buffer;
  }
  function startWorker() {
    if (packed) blobURL = URL.createObjectURL(new Blob([packed.worker],{type:'text/javascript'}));
    worker = new Worker(blobURL || new URL('./vision/worker.js', document.baseURI));
    worker.onerror = () => resetWorker('The recognition engine could not start.');
    worker.onmessage = ({data}) => {
      const request = requests.get(data.id);
      if (!request) return;
      if (data.status) { request.onStatus(data.status); return; }
      clearTimeout(request.timer);
      requests.delete(data.id);
      if (data.error) request.reject(Error(data.error)); else request.resolve(data.matches);
    };
  }
  async function pixels(file, focus) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const canvas = document.createElement('canvas'); canvas.width=192; canvas.height=192;
      const context=canvas.getContext('2d', {willReadFrequently:true});
      if (!context) throw Error('Image processing unavailable.');
      const w=img.naturalWidth, h=img.naturalHeight;
      if (!w || !h) throw Error('Could not read photo.');
      if (focus && Number.isFinite(focus.x) && Number.isFinite(focus.y)) {
        const side=Math.min(w,h)*0.65;
        const x=Math.max(0, Math.min(w-side,focus.x*w-side/2));
        const y=Math.max(0, Math.min(h-side,focus.y*h-side/2));
        context.drawImage(img,x,y,side,side,0,0,192,192);
      } else {
        context.drawImage(img,0,0,192,192);
      }
      const frame=context.getImageData(0,0,192,192).data, rgb=new Uint8Array(192*192*3);
      for(let i=0,j=0;i<frame.length;i+=4){rgb[j++]=frame[i];rgb[j++]=frame[i+1];rgb[j++]=frame[i+2];}
      return rgb.buffer;
    } finally { URL.revokeObjectURL(url); }
  }
  window.GlanceRecognizer = {
    async recognize(file,{onStatus=()=>{},focus}={}) {
      onStatus('Preparing the photo…');
      const rgb=await pixels(file,focus), fresh=!worker;
      if (fresh) startWorker();
      const id=++nextID;
      return new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>resetWorker('Recognition took too long.'),120000);
        requests.set(id,{onStatus,resolve,reject,timer});
        try {
          const assets=fresh && packed ? {model:decode(packed.model),wasm:decode(packed.wasm),labels:packed.labels} : null;
          worker.postMessage({id,rgb,packed:assets},assets?[rgb,assets.model,assets.wasm]:[rgb]);
        } catch (error) {resetWorker(error.message);}
      });
    }
  };
})();
