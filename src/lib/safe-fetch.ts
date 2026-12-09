/**
 * Fetches a user-supplied URL without letting it reach internal services
 * (loopback, private networks, cloud metadata). Redirects are re-checked.
 *
 * DNS can still change between the check and the request; run behind egress
 * rules if that residual risk matters.
 */
import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';

const blocked = new BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16],
  ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) {
  blocked.addSubnet(network, prefix, 'ipv4');
}
for (const [network, prefix] of [
  ['::', 128], ['::1', 128], ['64:ff9b::', 96], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8],
] as const) {
  blocked.addSubnet(network, prefix, 'ipv6');
}

export class UnsafeUrlError extends Error {}

export function isBlockedAddress(address: string): boolean {
  const mapped = address.toLowerCase().match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)?.[1];
  const ip = mapped ?? address;
  const family = isIP(ip);
  if (family === 0) return true;
  return blocked.check(ip, family === 4 ? 'ipv4' : 'ipv6');
}

export async function assertPublicUrl(url: URL): Promise<void> {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new UnsafeUrlError('Only http and https links are supported.');
  }
  if (url.port && url.port !== '80' && url.port !== '443') {
    throw new UnsafeUrlError('That link uses an unsupported port.');
  }

  const host = url.hostname.replace(/^\[|\]$/g, '');
  const addresses = isIP(host)
    ? [host]
    : (await lookup(host, { all: true }).catch(() => [])).map((entry) => entry.address);

  if (addresses.length === 0) throw new UnsafeUrlError('That website could not be found.');
  if (addresses.some(isBlockedAddress)) throw new UnsafeUrlError('That link is not a public website.');
}

export async function safeFetch(url: URL, init: RequestInit = {}, maxRedirects = 4): Promise<Response> {
  let current = url;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    await assertPublicUrl(current);
    const response = await fetch(current.toString(), { ...init, redirect: 'manual' });
    const location = response.status >= 300 && response.status < 400 ? response.headers?.get('location') : null;
    if (!location) return response;
    current = new URL(location, current);
  }

  throw new UnsafeUrlError('That link redirects too many times.');
}
