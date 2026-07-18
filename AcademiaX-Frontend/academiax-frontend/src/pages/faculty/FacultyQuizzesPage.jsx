import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useState } from 'react';
import { quizApi } from '../../api/quizApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function FacultyQuizzesPage() {
  const { data, loading, error, refetch } = useFetch(() => quizApi.getMyCreatedQuizzes(), []);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await quizApi.remove(deleteTarget.id);
      toast.success('Quiz deleted successfully');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete quiz'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Teaching"
        title="Quizzes"
        subtitle="Create quizzes and review student results."
        actions={
          <Link to="/faculty/quizzes/create" className="btn btn-brass">
            <i className="bi bi-plus-lg me-1" /> Create Quiz
          </Link>
        }
      />

      {loading && <Spinner label="Loading quizzes…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        (data || []).length === 0 ? (
          <EmptyState icon="bi-patch-question" title="No quizzes created yet" message="Create your first quiz for a course." />
        ) : (
          <div className="row g-3">
            {data.map((q) => (
              <div className="col-md-6 col-lg-4" key={q.id}>
                <div className="ax-card h-100">
                  <div className="ax-card__body">
                    <h6 className="mb-1">{q.title}</h6>
                    <div className="text-muted small mb-3">{q.courseName}</div>
                    <div className="d-flex justify-content-between small text-muted mb-3">
                      <span><i className="bi bi-patch-question me-1" />{q.questions?.length || 0} questions</span>
                      <span><i className="bi bi-award me-1" />{q.totalMarks} marks</span>
                      <span><i className="bi bi-clock me-1" />{q.durationMinutes} min</span>
                    </div>
                    <div className="d-flex gap-2">
                      <Link to={`/faculty/quizzes/${q.id}/results`} className="btn btn-sm btn-outline-navy flex-fill">
                        View Results
                      </Link>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(q)}>
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete quiz?"
        message={`This will permanently remove "${deleteTarget?.title}" and all its questions. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
