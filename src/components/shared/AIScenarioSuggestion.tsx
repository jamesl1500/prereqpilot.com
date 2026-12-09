'use client';

import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import styles from '@/styles/modules/components/ai-scenario-suggestion.module.scss';

interface ProgramOption {
  id: string;
  name: string;
}

export default function AIScenarioSuggestion() {
  const [programs, setPrograms] = useState<ProgramOption[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState('');
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/programs?filter=user');
        const json = res.ok ? await res.json() : { data: [] };
        setPrograms(json.data || []);
      } catch {
        setPrograms([]);
      }
    })();
  }, []);

  async function handleGetSuggestion() {
    if (!selectedProgramId) return;
    setLoading(true);
    setError(null);
    setSuggestion(null);

    try {
      const response = await fetch('/api/ai/scenario-suggestion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ programId: selectedProgramId }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get a suggestion');
      }

      setSuggestion(data.suggestion);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get a suggestion');
    } finally {
      setLoading(false);
    }
  }

  if (programs.length === 0) return null;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <Sparkles size={22} strokeWidth={2} />
        <h3 className={styles.title}>AI Scenario Optimizer</h3>
      </div>
      <p className={styles.subtitle}>
        Pick a program and get AI suggestions on the most efficient way to reach its GPA requirements.
      </p>

      <div className={styles.controls}>
        <select
          className={styles.select}
          value={selectedProgramId}
          onChange={(e) => setSelectedProgramId(e.target.value)}
          aria-label="Target program"
        >
          <option value="">Select a program…</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <button
          type="button"
          className={styles.button}
          onClick={handleGetSuggestion}
          disabled={!selectedProgramId || loading}
        >
          {loading ? 'Thinking…' : 'Get Suggestion'}
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}
      {suggestion && <div className={styles.suggestion}>{suggestion}</div>}
    </div>
  );
}
