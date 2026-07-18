import { useParams, useNavigate } from 'react-router-dom';
import { quizApi } from '../../api/quizApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function QuizResultsPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const { data: quiz } = useFetch(() => quizApi.getById(quizId), [quizId]);
  const { data: results, loading, error, refetch } = useFetch(() => quizApi.getResultsForQuiz(quizId), [quizId]);

  const average = results?.length
    ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(1)
    : 0;

  return (
    <div>
      <SectionHeader
        eyebrow="Teaching"
        title={quiz ? `Results — ${quiz.title}` : 'Quiz Results'}
        subtitle={quiz ? `${quiz.courseName} · ${quiz.totalMarks} marks total` : ''}
        actions={
          <button className="btn btn-outline-navy" onClick={() => navigate('/faculty/quizzes')}>
            <i className="bi bi-arrow-left me-1" /> Back to Quizzes
          </button>
        }
      />

      {loading && <Spinner label="Loading results…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        (results || []).length === 0 ? (
          <EmptyState icon="bi-award" title="No attempts yet" message="Results will appear here once students attempt this quiz." />
        ) : (
          <>
            <div className="row g-3 mb-3">
              <div className="col-4">
                <div className="ax-card ax-card__body text-center py-3">
                  <div className="ax-stat-card__value">{results.length}</div>
                  <div className="ax-stat-card__label">Attempts</div>
                </div>
              </div>
              <div className="col-4">
                <div className="ax-card ax-card__body text-center py-3">
                  <div className="ax-stat-card__value">{average}%</div>
                  <div className="ax-stat-card__label">Average Score</div>
                </div>
              </div>
              <div className="col-4">
                <div className="ax-card ax-card__body text-center py-3">
                  <div className="ax-stat-card__value">{Math.max(...results.map((r) => r.percentage))}%</div>
                  <div className="ax-stat-card__label">Highest Score</div>
                </div>
              </div>
            </div>

            <div className="ax-table-wrap">
              <table className="table ax-table mb-0">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Marks</th>
                    <th>Percentage</th>
                    <th>Attempted On</th>
                  </tr>
                </thead>
                <tbody>
                  {[...results].sort((a, b) => b.percentage - a.percentage).map((r) => (
                    <tr key={r.id}>
                      <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{r.studentName}</td>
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
