import MarketingPage from '@/components/marketing/MarketingPage';
import SignupCta from '@/components/marketing/SignupCta';
import JsonLd from '@/components/marketing/JsonLd';
import { FAQS } from '@/content/faq';
import { faqSchema, pageMetadata } from '@/lib/seo';
import styles from '@/styles/modules/pages/marketing.module.scss';

export const metadata = pageMetadata({
  title: 'Frequently Asked Questions',
  description: 'How PrereqPilot handles transcripts, the AI advisor, program requirements and your data.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <MarketingPage
      title="Frequently asked questions"
      intro="What PrereqPilot does, and what it does not do."
      crumbs={[{ name: 'FAQ', path: '/faq' }]}
    >
      <JsonLd data={faqSchema(FAQS)} />
      <div className={styles.faq}>
        {FAQS.map((faq) => (
          <details key={faq.question}>
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
      <SignupCta source="faq" />
    </MarketingPage>
  );
}
