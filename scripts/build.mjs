import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';

const out = path.resolve('dist');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
// The server reads the site's static files at run time, so they ship in the build output.
await cp('public', path.join(out, 'public'), { recursive: true });
await cp('server.mjs', path.join(out, 'server.mjs'));
await cp('service.mjs', path.join(out, 'service.mjs'));
