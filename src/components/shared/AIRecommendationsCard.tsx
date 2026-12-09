'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import styles from '@/styles/modules/components/ai-recommendations-card.module.scss';

interface Recommendation {
  programId: string;
  programName: string;
  fit: 'eligible' | 'close' | 'reach';
  reason: string;
}

const FIT_LABEL: Record<Recommendation['fit'], string> = {
  eligible: 'Eligible now',
  close: 'Close — small gap',
  reach: 'Reach goal',
};

export default function AIRecommendationsCard() {
  const [recommendations, setRecommendations] = useState<Recommendation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGetRecommendations() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/recommendations');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get recommendations');
      }

      setRecommendations(data.recommendations || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get recommendations');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.iconWrapper}>
          <Sparkles size={24} strokeWidth={2} />
        </div>
        <div>
          <h3 className={styles.title}>AI Program Recommendations</h3>
          <p className={styles.subtitle}>
            Get personalized program picks based on your courses and GPA
          </p>
        </div>
      </div>

      {!recommendations && (
        <button
          type="button"
          className={styles.actionButton}
          onClick={handleGetRecommendations}
          disabled={loading}
        >
          {loading ? 'Analyzing your profile…' : 'Get AI Recommendations'}
        </button>
      )}

      {error && <div className={styles.error}>{error}</div>}

      {recommendations && (
        <>
          {recommendations.length === 0 ? (
            <p className={styles.empty}>No strong matches yet — add more courses or programs to see recommendations.</p>
          ) : (
            <ul className={styles.list}>
              {recommendations.map((rec) => (
                <li key={rec.programId} className={styles.item}>
                  <div className={styles.itemHeader}>
                    <Link href={`/programs/${rec.programId}`} className={styles.itemName}>
                      {rec.programName}
                    </Link>
                    <span className={styles[`fit_${rec.fit}`]}>{FIT_LABEL[rec.fit]}</span>
                  </div>
                  <p className={styles.itemReason}>{rec.reason}</p>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className={styles.refreshButton} onClick={handleGetRecommendations} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh Recommendations'}
          </button>
        </>
      )}
    </div>
  );
}
