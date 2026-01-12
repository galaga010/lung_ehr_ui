import { useState } from 'react';
import { apiFetch } from '../api/client';

type Props = { accessToken: string };

export default function SearchPage({ accessToken }: Props) {
  const [query, setQuery] = useState('');
  const [smokingStatus, setSmokingStatus] = useState<string>('');
  const [hasLungCancer, setHasLungCancer] = useState<boolean | ''>('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [llmPrompt, setLlmPrompt] = useState('');
  const [llmAnswer, setLlmAnswer] = useState<string | null>(null);
  const [llmLoading, setLlmLoading] = useState(false);
  const [llmError, setLlmError] = useState<string | null>(null);

  const runSearch = async () => {
    setLoading(true);
    setError(null);
    try {
      const filters: any = {};
      if (smokingStatus) filters.smoking_status = smokingStatus;
      if (hasLungCancer !== '') filters.has_lung_cancer = hasLungCancer;

      const data = await apiFetch(
        '/api/v1/search/patients-simple/',
        {
          method: 'POST',
          body: JSON.stringify({ query, filters }),
        },
        accessToken,
      );
      setResults(data.results);
    } catch (err: any) {
      setError(err.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const runLlmQuery = async () => {
    if (!llmPrompt.trim()) return;
    setLlmLoading(true);
    setLlmError(null);
    setLlmAnswer(null);
    try {
      const data = await apiFetch(
        '/api/v1/search/chat/',
        {
          method: 'POST',
          body: JSON.stringify({ prompt: llmPrompt }),
        },
        accessToken,
      );
      setLlmAnswer(data.answer || '(no answer returned)');
    } catch (err: any) {
      setLlmError(err.message || 'LLM request failed');
    } finally {
      setLlmLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#ffffff',
      }}
     //  style={{
      // minHeight: '100vh',
      // backgroundColor: '#f5f5f5',
      // paddingTop: '3rem',
      // paddingBottom: '3rem',
     // }}
    >
     <div
        style={{ 
          width: '100%',
          maxWidth: '1500px',
          display: 'table',
          margin: '0 auto',
          padding: '2rem',
          backgroundColor: '#ffffff',
          borderRadius: 8,
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        }}
      >
        <h1 style={{ marginBottom: '1.5rem', textAlign: 'center', color: '#000000' }}>Patient Search</h1>
        {error && (
          <div style={{ color: '#b00020', marginBottom: '1rem', fontSize: 14 }}>{error}</div>
        )}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '1.5rem',
          }}
        >
          <input
            placeholder="Search text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              flex: '1 1 320px',
              padding: '0.5rem 0.75rem',
              borderRadius: 4,
              border: '1px solid #000000',
              backgroundColor: '#ffffff',
              color: '#000000',
            }}
          />
          <select
            value={smokingStatus}
            onChange={e => setSmokingStatus(e.target.value)}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: 4,
              border: '1px solid #000000',
              backgroundColor: '#ffffff',
              color: '#000000',
              minWidth: 180,
            }}
          >
            <option value="">Any smoking status</option>
            <option value="never">Never</option>
            <option value="former">Former</option>
            <option value="current">Current</option>
          </select>
          <select
            value={hasLungCancer === '' ? '' : hasLungCancer ? 'yes' : 'no'}
            onChange={e => {
              const v = e.target.value;
              setHasLungCancer(v === '' ? '' : v === 'yes');
            }}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: 4,
              border: '1px solid #000000',
              backgroundColor: '#ffffff',
              color: '#000000',
              minWidth: 180,
            }}
          >
            <option value="">Any cancer status</option>
            <option value="yes">Has lung cancer</option>
            <option value="no">No lung cancer</option>
          </select>
          <button
            onClick={runSearch}
            disabled={loading}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: 4,
              border: '1px solid #000000',
              backgroundColor: '#ffffff',
              color: '#000000',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            border: '1px solid #d1d5db',
            fontSize: 14,
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#e5e7eb' }}>
              <th style={{ padding: '0.5rem', border: '1px solid #d1d5db', textAlign: 'left', color: '#000000' }}>Name</th>
              <th style={{ padding: '0.5rem', border: '1px solid #d1d5db', textAlign: 'left', color: '#000000' }}>Age</th>
              <th style={{ padding: '0.5rem', border: '1px solid #d1d5db', textAlign: 'left', color: '#000000' }}>Smoking</th>
              <th style={{ padding: '0.5rem', border: '1px solid #d1d5db', textAlign: 'left', color: '#000000' }}>Pack-years</th>
              <th style={{ padding: '0.5rem', border: '1px solid #d1d5db', textAlign: 'left', color: '#000000' }}>LDCT eligible</th>
              <th style={{ padding: '0.5rem', border: '1px solid #d1d5db', textAlign: 'left', color: '#000000' }}>Lung cancer</th>
              <th style={{ padding: '0.5rem', border: '1px solid #d1d5db', textAlign: 'left', color: '#000000' }}>Stage</th>
            </tr>
          </thead>
          <tbody>
            {results.map((p, idx) => (
              <tr
                key={p.id}
                style={{
                  backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f3f4f6',
                }}
              >
                <td style={{ padding: '0.5rem', border: '1px solid #e5e7eb', color: '#000000' }}>{p.full_name}</td>
                <td style={{ padding: '0.5rem', border: '1px solid #e5e7eb', color: '#000000' }}>{p.age}</td>
                <td style={{ padding: '0.5rem', border: '1px solid #e5e7eb', color: '#000000' }}>{p.smoking_status}</td>
                <td style={{ padding: '0.5rem', border: '1px solid #e5e7eb', color: '#000000' }}>{p.pack_years}</td>
                <td style={{ padding: '0.5rem', border: '1px solid #e5e7eb', color: '#000000' }}>{p.ldct_eligible ? 'Yes' : 'No'}</td>
                <td style={{ padding: '0.5rem', border: '1px solid #e5e7eb', color: '#000000' }}>{p.has_lung_cancer ? 'Yes' : 'No'}</td>
                <td style={{ padding: '0.5rem', border: '1px solid #e5e7eb', color: '#000000' }}>{p.cancer_stage}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Basic OpenAI-backed chat exposed in this UI */}
        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ marginBottom: '0.75rem', color: '#000000' }}>Basic AI Chat (OpenAI)</h2>
          <p style={{ fontSize: 14, color: '#000000', marginBottom: '0.5rem' }}>
            Enter a natural language question about the lung cancer cohort. This chat uses a
            general OpenAI model and does not have direct database or MCP tool access.
          </p>
          <textarea
            value={llmPrompt}
            onChange={e => setLlmPrompt(e.target.value)}
            placeholder="e.g., Show me summary statistics for LDCT-eligible current smokers over 60."
            rows={4}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: 4,
              border: '1px solid #000000',
              resize: 'vertical',
              fontSize: 14,
              marginBottom: '0.5rem',
              backgroundColor: '#ffffff',
              color: '#000000',
            }}
          />
          <button
            onClick={runLlmQuery}
            disabled={llmLoading}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: 4,
              border: '1px solid #000000',
              backgroundColor: '#ffffff',
              color: '#000000',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {llmLoading ? 'Asking…' : 'Ask LLM'}
          </button>
          {llmError && (
            <div style={{ marginTop: '0.5rem', color: '#b00020', fontSize: 14 }}>
              {llmError}
            </div>
          )}
          {llmAnswer && (
            <div
              style={{
                marginTop: '1rem',
                padding: '1rem',
                borderRadius: 4,
                backgroundColor: '#f9fafb',
                border: '1px solid #e5e7eb',
                whiteSpace: 'pre-wrap',
                fontSize: 14,
                color: '#000000',
              }}
            >
              {llmAnswer}
            </div>
          )}
        </div>

        {/* Advanced MCP / Claude section (documentation-only for now) */}
        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ marginBottom: '0.5rem', color: '#000000' }}>Advanced MCP Analysis (Claude)</h2>
          <p style={{ fontSize: 14, color: '#000000', marginBottom: '0.5rem' }}>
            For rich, tool-based analysis of the synthetic lung cancer EHR data, run the
            MCP server for this project and connect it to Claude Desktop or Claude Dev.
            From Claude, you can ask natural language questions like:
          </p>
          <ul style={{ fontSize: 14, color: '#000000', paddingLeft: '1.25rem', marginBottom: '0.5rem' }}>
            <li>
              "Summarize LDCT-eligible current smokers over 60 and highlight those with
              stage III or IV lung cancer."
            </li>
            <li>
              "For former smokers, show pack-year distribution and time since cessation."
            </li>
          </ul>
          <p style={{ fontSize: 13, color: '#000000' }}>
            This section documents the advanced workflow; interaction happens via Claude
            with MCP rather than directly in this web UI.
          </p>
        </div>
      </div>
    </div>
  );
}