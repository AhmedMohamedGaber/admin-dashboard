import base64, json, os

files = [l.strip() for l in open('/tmp/files.txt') if l.strip()]
files = [f for f in files if f not in ('package.json', 'index.html') and os.path.exists(f)]

items = []
for f in files:
    raw = open(f, 'rb').read()
    items.append((f, len(raw), base64.b64encode(raw).decode()))

items.sort(key=lambda x: -x[1])
batches, cur, size = [], [], 0
LIMIT = 170_000
for f, n, b64 in items:
    if cur and size + len(b64) > LIMIT:
        batches.append(cur)
        cur, size = [], 0
    cur.append((f, b64))
    size += len(b64)
if cur:
    batches.append(cur)

for i, batch in enumerate(batches):
    data = [{'path': f, 'b64': b} for f, b in batch]
    script = """
const data = %s;
const dt = new DataTransfer();
for (const item of data) {
  const bin = atob(item.b64); const bytes = new Uint8Array(bin.length);
  for (let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
  dt.items.add(new File([bytes], item.path, {type:'text/plain'}));
}
const zone = document.querySelector('file-attachment');
for (const t of ['dragenter','dragover','drop']) zone.dispatchEvent(new DragEvent(t,{bubbles:true,cancelable:true,dataTransfer:dt}));
await new Promise(r=>setTimeout(r,2500));
return JSON.stringify({added: data.length, total: document.querySelectorAll('file-attachment li').length});
""" % json.dumps(data)
    path = '/tmp/inj%02d.js' % i
    open(path, 'w').write(script)
    print(path, len(batch), 'files,', sum(len(b) for _, b in batch), 'b64 chars')
print('total files', sum(len(b) for b in batches))
