/**
 * @jest-environment node
 */
import { assertPublicUrl, isBlockedAddress, safeFetch } from '@/lib/safe-fetch';

describe('safe fetch', () => {
  it.each(['127.0.0.1', '10.1.2.3', '169.254.169.254', '192.168.1.1', '::1', 'fd00::1', '::ffff:127.0.0.1', 'nonsense'])(
    'blocks %s',
    (address) => expect(isBlockedAddress(address)).toBe(true)
  );

  it('allows public addresses', () => {
    expect(isBlockedAddress('93.184.216.34')).toBe(false);
  });

  it.each([
    'file:///etc/passwd',
    'http://127.0.0.1/',
    'http://[::1]/',
    'http://169.254.169.254/latest/meta-data/',
    'http://2130706433/',
    'https://93.184.216.34:8080/',
  ])('rejects %s', async (url) => {
    await expect(assertPublicUrl(new URL(url))).rejects.toThrow();
  });

  it('re-checks redirect targets', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      new Response(null, { status: 302, headers: { location: 'http://127.0.0.1/' } })
    ) as any;
    await expect(safeFetch(new URL('https://93.184.216.34/'))).rejects.toThrow('not a public website');
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
