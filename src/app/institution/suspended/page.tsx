import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Account suspended', robots: { index: false } };

export default function InstitutionSuspendedPage() {
  return (
    <main style={{ maxWidth: '32rem', margin: '0 auto', padding: '6rem 1.5rem', textAlign: 'center' }}>
      <h1>Institution account suspended</h1>
      <p>Your institution&rsquo;s access is currently suspended. Contact us and we will look into it.</p>
      <p>
        <Link href="/contact">Contact support</Link>
      </p>
    </main>
  );
}
