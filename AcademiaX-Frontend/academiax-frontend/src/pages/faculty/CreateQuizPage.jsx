import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { facultyApi } from '../../api/facultyApi';
import { quizApi } from '../../api/quizApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';

function newQuestion() {
  return {
    key: crypto.randomUUID(),
    questionText: '',
    marks: 1,
    options: [
      { key: crypto.randomUUID(), optionText: '', isCorrect: true },
      { key: crypto.randomUUID(), optionText: '', isCorrect: false },
    ],
  };
}

export default function CreateQuizPage() {
  const navigate = useNavigate();
  const { data: myCourses } = useFetch(() => facultyApi.getMyCourses(), []);

  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [questions, setQuestions] = useState([newQuestion()]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const updateQuestion = (key, patch) => {
    setQuestions((qs) => qs.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  };

  const updateOption = (qKey, oKey, patch) => {
    setQuestions((qs) => qs.map((q) => {
      if (q.key !== qKey) return q;
      return { ...q, options: q.options.map((o) => (o.key === oKey ? { ...o, ...patch } : o)) };
    }));
  };

  const setCorrectOption = (qKey, oKey) => {
    setQuestions((qs) => qs.map((q) => {
      if (q.key !== qKey) return q;
      return { ...q, options: q.options.map((o) => ({ ...o, isCorrect: o.key === oKey })) };
    }));
  };

  const addOption = (qKey) => {
    setQuestions((qs) => qs.map((q) => (
      q.key === qKey ? { ...q, options: [...q.options, { key: crypto.randomUUID(), optionText: '', isCorrect: false }] } : q
    )));
  };

  const removeOption = (qKey, oKey) => {
    setQuestions((qs) => qs.map((q) => {
      if (q.key !== qKey || q.options.length <= 2) return q;
      const remaining = q.options.filter((o) => o.key !== oKey);
      if (!remaining.some((o) => o.isCorrect)) remaining[0].isCorrect = true;
      return { ...q, options: remaining };
    }));
  };

  const addQuestion = () => setQuestions((qs) => [...qs, newQuestion()]);
  const removeQuestion = (key) => setQuestions((qs) => (qs.length > 1 ? qs.filter((q) => q.key !== key) : qs));

  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Quiz title is required';
    if (!courseId) errs.courseId = 'Select a course';
    if (!durationMinutes || durationMinutes < 1) errs.durationMinutes = 'Duration must be at least 1 minute';
    questions.forEach((q, i) => {
      if (!q.questionText.trim()) errs[`q${i}`] = 'Question text is required';
      if (q.options.some((o) => !o.optionText.trim())) errs[`q${i}opts`] = 'All options need text';
      if (!q.options.some((o) => o.isCorrect)) errs[`q${i}correct`] = 'Mark one option as correct';
    });
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.error('Please fix the highlighted fields');
      return;
    }

    setSaving(true);
    try {
      await quizApi.create({
        title,
        courseId: Number(courseId),
        durationMinutes: Number(durationMinutes),
        questions: questions.map((q) => ({
          questionText: q.questionText,
          marks: Number(q.marks),
          options: q.options.map((o) => ({ optionText: o.optionText, isCorrect: o.isCorrect })),
        })),
      });
      toast.success('Quiz created successfully');
      navigate('/faculty/quizzes');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create quiz'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <SectionHeader eyebrow="Teaching" title="Create Quiz" subtitle="Build an objective quiz with automatic evaluation." />

      <form onSubmit={handleSubmit} noValidate>
        <div className="ax-card mb-3">
          <div className="ax-card__body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="ax-label">Quiz Title</label>
                <input className={`form-control ${errors.title ? 'is-invalid' : ''}`} value={title} onChange={(e) => setTitle(e.target.value)} />
                {errors.title && <div className="invalid-feedback">{errors.title}</div>}
              </div>
              <div className="col-md-4">
                <label className="ax-label">Course</label>
                <select className={`form-select ${errors.courseId ? 'is-invalid' : ''}`} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                  <option value="">Select</option>
                  {(myCourses || []).map((c) => <option key={c.id} value={c.id}>{c.courseCode} — {c.courseName}</option>)}
                </select>
                {errors.courseId && <div className="invalid-feedback">{errors.courseId}</div>}
              </div>
              <div className="col-md-2">
                <label className="ax-label">Duration (min)</label>
                <input type="number" min={1} className={`form-control ${errors.durationMinutes ? 'is-invalid' : ''}`} value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} />
                {errors.durationMinutes && <div className="invalid-feedback">{errors.durationMinutes}</div>}
              </div>
            </div>
          </div>
        </div>

        {questions.map((q, qi) => (
          <div className="ax-card mb-3" key={q.key}>
            <div className="ax-card__header">
              <h6 className="mb-0">Question {qi + 1}</h6>
              {questions.length > 1 && (
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeQuestion(q.key)}>
                  <i className="bi bi-trash" />
                </button>
              )}
            </div>
            <div className="ax-card__body">
              <div className="row g-3 mb-3">
                <div className="col-md-9">
                  <label className="ax-label">Question Text</label>
                  <input
                    className={`form-control ${errors[`q${qi}`] ? 'is-invalid' : ''}`}
                    value={q.questionText}
                    onChange={(e) => updateQuestion(q.key, { questionText: e.target.value })}
                  />
                  {errors[`q${qi}`] && <div className="invalid-feedback">{errors[`q${qi}`]}</div>}
                </div>
                <div className="col-md-3">
                  <label className="ax-label">Marks</label>
                  <input
                    type="number" min={1}
                    className="form-control"
                    value={q.marks}
                    onChange={(e) => updateQuestion(q.key, { marks: e.target.value })}
                  />
                </div>
              </div>

              <label className="ax-label">Options — select the correct one</label>
              {errors[`q${qi}correct`] && <div className="text-danger small mb-2">{errors[`q${qi}correct`]}</div>}
              {q.options.map((o, oi) => (
                <div className="d-flex align-items-center gap-2 mb-2" key={o.key}>
                  <input
                    type="radio"
                    className="form-check-input m-0"
                    name={`correct-${q.key}`}
                    checked={o.isCorrect}
                    onChange={() => setCorrectOption(q.key, o.key)}
                  />
                  <input
                    className={`form-control ${errors[`q${qi}opts`] && !o.optionText.trim() ? 'is-invalid' : ''}`}
                    placeholder={`Option ${oi + 1}`}
                    value={o.optionText}
                    onChange={(e) => updateOption(q.key, o.key, { optionText: e.target.value })}
                  />
                  {q.options.length > 2 && (
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => removeOption(q.key, o.key)}>
                      <i className="bi bi-x" />
                    </button>
                  )}
                </div>
              ))}
              <button type="button" className="btn btn-sm btn-outline-navy mt-1" onClick={() => addOption(q.key)}>
                <i className="bi bi-plus-lg me-1" /> Add Option
              </button>
            </div>
          </div>
        ))}

        <button type="button" className="btn btn-outline-navy mb-4" onClick={addQuestion}>
          <i className="bi bi-plus-lg me-1" /> Add Question
        </button>

        <div className="ax-card">
          <div className="ax-card__body d-flex justify-content-between align-items-center">
            <div className="small text-muted">Total marks: <strong style={{ color: 'var(--ax-navy-900)' }}>{totalMarks}</strong></div>
            <button type="submit" className="btn btn-brass px-4" disabled={saving}>
              {saving ? 'Creating…' : 'Create Quiz'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
