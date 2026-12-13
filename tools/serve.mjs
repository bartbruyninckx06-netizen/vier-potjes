import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname, join, normalize, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const app = join(root, 'app') + sep;
const fake = join(root, 'tools', 'fake-claude.js');
const types = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript'};
const inject = `<script type="module">
import {createFakeClaude} from './__fake-claude.js';
window.claude = createFakeClaude(localStorage);
</script>
`;

// Met --web draait de app zoals op de echte website: zonder nagemaakte claude.ai.
const web = process.argv.includes('--web');
const port = web ? 4174 : 4173;

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = path === '/__fake-claude.js' ? fake : normalize(join(app, path === '/' ? 'index.html' : path));
  try {
    if (file !== fake && !file.startsWith(app)) throw new Error('buiten app/');
    let body = await readFile(file, 'utf8');
    if (!web && file.endsWith('index.html')) body = body.replace('<script type="module"', `${inject}<script type="module"`);
    res.writeHead(200, {'content-type': `${types[extname(file)] ?? 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store'});
    res.end(body);
  } catch {
    res.writeHead(404).end('Niet gevonden');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
