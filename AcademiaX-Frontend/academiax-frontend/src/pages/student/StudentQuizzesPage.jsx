import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentApi } from '../../api/studentApi';
import { quizApi } from '../../api/quizApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';

export default function StudentQuizzesPage() {
  const { data: courses } = useFetch(() => studentApi.getMyCourses(), []);
  const { data: myResults } = useFetch(() => quizApi.getMyResults(), []);

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!courses) return;
    if (courses.length === 0) {
      setQuizzes([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    Promise.all(courses.map((c) => quizApi.getByCourse(c.id).then((res) => res.data.data)))
      .then((lists) => setQuizzes(lists.flat()))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load quizzes')))
      .finally(() => setLoading(false));
  }, [courses]);

  const attemptedIds = new Set((myResults || []).map((r) => r.quizId));

  return (
    <div>
      <SectionHeader eyebrow="Learning" title="Quizzes" subtitle="Attempt available quizzes for your enrolled courses." />

      {loading && <Spinner label="Loading quizzes…" />}
      {!loading && error && <ErrorAlert message={error} />}

      {!loading && !error && (
        quizzes.length === 0 ? (
          <EmptyState icon="bi-patch-question" title="No quizzes available yet" message="Your instructors haven't published any quizzes for your courses." />
        ) : (
          <div className="row g-3">
            {quizzes.map((q) => {
              const attempted = attemptedIds.has(q.id);
              return (
                <div className="col-md-6 col-lg-4" key={q.id}>
                  <div className="ax-card h-100">
                    <div className="ax-card__body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="mb-0">{q.title}</h6>
                        {attempted && <Badge variant="success">Completed</Badge>}
                      </div>
                      <div className="text-muted small mb-3">{q.courseName}</div>
                      <div className="d-flex justify-content-between small text-muted mb-3">
                        <span><i className="bi bi-patch-question me-1" />{q.questions?.length || 0} questions</span>
                        <span><i className="bi bi-award me-1" />{q.totalMarks} marks</span>
                        <span><i className="bi bi-clock me-1" />{q.durationMinutes} min</span>
                      </div>
                      {attempted ? (
                        <Link to="/student/quizzes/results" className="btn btn-sm btn-outline-navy w-100">
                          View Result
                        </Link>
                      ) : (
                        <Link to={`/student/quizzes/${q.id}/attempt`} className="btn btn-sm btn-brass w-100">
                          Attempt Quiz
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
