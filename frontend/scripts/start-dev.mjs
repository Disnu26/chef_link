/**
 * Start Expo on LAN with the machine's Wi‑Fi/Ethernet IP.
 * Expo's default detector (internal-ip) often returns null on Windows,
 * which forces exp://127.0.0.1 and breaks Expo Go on a physical device.
 */
import { spawn } from 'child_process';
import os from 'os';

function isPrivateIPv4(ip) {
  const [a, b] = ip.split('.').map(Number);
  if (a === 10) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return false;
}

function scoreInterface(name, ip) {
  const lower = name.toLowerCase();
  let score = 0;
  if (/wi-?fi|wlan|wireless/i.test(lower)) score += 100;
  if (/ethernet|eth/i.test(lower)) score += 80;
  if (ip.startsWith('192.168.')) score += 50;
  if (ip.startsWith('10.')) score += 40;
  return score;
}

function getLanIPv4() {
  const candidates = [];

  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    if (!addrs) continue;
    if (/virtual|vmware|vbox|vethernet|hyper-v|loopback|tunnel|bluetooth|npcap|wsl/i.test(name)) {
      continue;
    }

    for (const addr of addrs) {
      const family = addr.family;
      if (family !== 'IPv4' && family !== 4) continue;
      if (addr.internal) continue;
      if (!isPrivateIPv4(addr.address)) continue;
      candidates.push({ ip: addr.address, score: scoreInterface(name, addr.address) });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.ip ?? null;
}

const lanIp = getLanIPv4();
const env = { ...process.env };

if (lanIp) {
  env.REACT_NATIVE_PACKAGER_HOSTNAME = lanIp;
  console.log(`LAN dev server: exp://${lanIp}:8081 (auto-detected, not stored in .env)`);
} else {
  console.warn(
    'Could not detect a private LAN IP. Expo may fall back to localhost.\n' +
      'Use the same Wi‑Fi on phone and PC, or run: npx expo start --localhost'
  );
}

// Pass --web to open the browser (e.g. npm run web). Default: LAN + mobile QR only.
const expoArgs = ['expo', 'start', '--lan', ...process.argv.slice(2)];
const child = spawn('npx', expoArgs, {
  stdio: 'inherit',
  shell: true,
  env,
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
