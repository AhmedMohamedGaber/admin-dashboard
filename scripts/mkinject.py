import base64, json

files = ['package.json', 'index.html']
data = [{'path': f, 'b64': base64.b64encode(open(f, 'rb').read()).decode()} for f in files]
script = """
const data = %s;
const dt = new DataTransfer();
for (const item of data) {
  const bin = atob(item.b64); const bytes = new Uint8Array(bin.length);
  for (let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
  const f = new File([bytes], item.path, {type:'text/plain'});
  dt.items.add(f);
}
const zone = document.querySelector('file-attachment') || document.querySelector('file-attachment-form') || document.querySelector('.js-upload-manifest-file-container');
if (!zone) return 'nozone';
for (const t of ['dragenter','dragover','drop']) zone.dispatchEvent(new DragEvent(t,{bubbles:true,cancelable:true,dataTransfer:dt}));
await new Promise(r=>setTimeout(r,3000));
const names=[...document.querySelectorAll('.js-filename, li')].map(e=>e.textContent.trim()).filter(t=>t.indexOf('.')>0).slice(0,6);
return JSON.stringify({zone: zone.tagName, names});
""" % json.dumps(data)
open('/tmp/inject3.js', 'w').write(script)
print('ok')
