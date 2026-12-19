import base64, json

b64 = base64.b64encode(open('package.json', 'rb').read()).decode()
script = """
const b64 = %s;
const bin = atob(b64); const bytes = new Uint8Array(bin.length);
for (let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
const file = new File([bytes], 'package.json', {type:'application/json'});
const dt = new DataTransfer(); dt.items.add(file);
const input = document.querySelector('#upload-manifest-files-input');
const res = {};
try { input.files = dt.files; res.assign = input.files.length; } catch (e) { res.assign = 'err:' + e.message; }
input.dispatchEvent(new Event('change', {bubbles:true}));
await new Promise(r=>setTimeout(r,1500));
res.after = input.files.length;
const fa = document.querySelector('file-attachment');
res.manifest = fa ? fa.innerText.trim().slice(0,150) : 'none';
res.html = fa ? fa.innerHTML.length : 0;
return JSON.stringify(res);
""" % json.dumps(b64)
open('/tmp/injtest.js', 'w').write(script)
print('ok')
