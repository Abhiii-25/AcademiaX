import { quizApi } from '../../api/quizApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function StudentQuizResultsPage() {
  const { data, loading, error, refetch } = useFetch(() => quizApi.getMyResults(), []);

  const average = data?.length ? (data.reduce((s, r) => s + r.percentage, 0) / data.length).toFixed(1) : 0;

  return (
    <div>
      <SectionHeader eyebrow="Learning" title="Quiz Results" subtitle="Your complete quiz attempt history." />

      {loading && <Spinner label="Loading results…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        (data || []).length === 0 ? (
          <EmptyState icon="bi-award" title="No quiz attempts yet" message="Attempt a quiz from the Quizzes page to see results here." />
        ) : (
          <>
            <div className="ax-card mb-3">
              <div className="ax-card__body py-3 d-flex align-items-baseline gap-2">
                <span className="ax-stat-card__value">{average}%</span>
                <span className="text-muted small">average score across {data.length} attempt{data.length !== 1 ? 's' : ''}</span>
              </div>
            </div>

            <div className="ax-table-wrap">
              <table className="table ax-table mb-0">
                <thead>
                  <tr><th>Quiz</th><th>Marks</th><th>Percentage</th><th>Attempted On</th></tr>
                </thead>
                <tbody>
                  {[...data].sort((a, b) => new Date(b.attemptedAt) - new Date(a.attemptedAt)).map((r) => (
                    <tr key={r.id}>
                      <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{r.quizTitle}</td>
                      <td>{r.marksObtained} / {r.totalMarks}</td>
                      <td>{r.percentage}%</td>
                      <td className="text-muted">{new Date(r.attemptedAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )
      )}
    </div>
  );
}
