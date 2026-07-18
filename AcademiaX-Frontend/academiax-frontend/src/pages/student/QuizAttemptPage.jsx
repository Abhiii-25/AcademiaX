import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { quizApi } from '../../api/quizApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';

export default function QuizAttemptPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    quizApi.getById(quizId)
      .then((res) => {
        const q = res.data.data;
        setQuiz(q);
        setSecondsLeft(q.durationMinutes * 60);
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load quiz')))
      .finally(() => setLoading(false));
  }, [quizId]);

  useEffect(() => {
    if (secondsLeft === null || result) return;
    if (secondsLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, result]);

  const selectAnswer = (questionId, optionId) => {
    setAnswers((a) => ({ ...a, [questionId]: optionId }));
  };

  const handleSubmit = async (auto = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedOptionId]) => ({
          questionId: Number(questionId),
          selectedOptionId: Number(selectedOptionId),
        })),
      };
      const res = await quizApi.attempt(quizId, payload);
      setResult(res.data.data);
      toast.success(auto ? 'Time up — quiz submitted automatically' : 'Quiz submitted successfully');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to submit quiz'));
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  if (loading) return <Spinner label="Loading quiz…" />;
  if (error) return <ErrorAlert message={error} />;
  if (!quiz) return null;

  if (result) {
    return (
      <div>
        <SectionHeader eyebrow="Learning" title="Quiz Submitted" subtitle={quiz.title} />
        <div className="ax-card" style={{ maxWidth: 480 }}>
          <div className="ax-card__body text-center py-4">
            <i className="bi bi-check-circle-fill" style={{ fontSize: '2.5rem', color: 'var(--ax-success)' }} />
            <h3 className="mt-3 mb-1">{result.marksObtained} / {result.totalMarks}</h3>
            <p className="text-muted mb-4">{result.percentage}% score</p>
            <button className="btn btn-brass px-4" onClick={() => navigate('/student/quizzes/results')}>
              View All Results
            </button>
          </div>
        </div>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;

  return (
    <div>
      <SectionHeader
        eyebrow="Learning"
        title={quiz.title}
        subtitle={`${quiz.courseName} · ${quiz.totalMarks} marks`}
        actions={
          <div className="ax-badge ax-badge--warning" style={{ fontSize: '0.9rem' }}>
            <i className="bi bi-clock me-1" /> {formatTime(secondsLeft)}
          </div>
        }
      />

      <div className="mb-3 small text-muted">{answeredCount} of {quiz.questions.length} questions answered</div>

      {quiz.questions.map((q, qi) => (
        <div className="ax-card mb-3" key={q.id}>
          <div className="ax-card__body">
            <div className="d-flex justify-content-between mb-3">
              <h6 className="mb-0">Q{qi + 1}. {q.questionText}</h6>
              <span className="text-muted small">{q.marks} marks</span>
            </div>
            {q.options.map((o) => (
              <label
                key={o.id}
                className="d-flex align-items-center gap-2 px-3 py-2 mb-2"
                style={{
                  border: `1px solid ${answers[q.id] === o.id ? 'var(--ax-navy-700)' : 'var(--ax-border)'}`,
                  borderRadius: 'var(--ax-radius-sm)',
                  cursor: 'pointer',
                  background: answers[q.id] === o.id ? 'var(--ax-navy-50)' : 'transparent',
                }}
              >
                <input
                  type="radio"
                  className="form-check-input m-0"
                  name={`question-${q.id}`}
                  checked={answers[q.id] === o.id}
                  onChange={() => selectAnswer(q.id, o.id)}
                />
                <span className="small">{o.optionText}</span>
              </label>
            ))}
          </div>
        </div>
      ))}

      <div className="d-flex justify-content-end">
        <button className="btn btn-brass px-4" onClick={() => handleSubmit(false)} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit Quiz'}
        </button>
      </div>
    </div>
  );
}
