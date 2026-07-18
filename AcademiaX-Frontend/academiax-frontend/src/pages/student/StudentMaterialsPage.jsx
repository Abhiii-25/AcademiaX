import { useEffect, useState } from 'react';
import { studentApi } from '../../api/studentApi';
import { studyMaterialApi } from '../../api/studyMaterialApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';

const TYPE_ICON = { PDF: 'bi-file-earmark-pdf', PPT: 'bi-file-earmark-slides', NOTES: 'bi-file-earmark-text', VIDEO_LINK: 'bi-play-btn' };

export default function StudentMaterialsPage() {
  const { data: courses } = useFetch(() => studentApi.getMyCourses(), []);
  const [courseId, setCourseId] = useState('');
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!courses || courses.length === 0) return;
    setCourseId((prev) => prev || String(courses[0].id));
  }, [courses]);

  useEffect(() => {
    if (!courseId) return;
    setLoading(true);
    setError('');
    studyMaterialApi.getByCourse(courseId)
      .then((res) => setMaterials(res.data.data))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load study materials')))
      .finally(() => setLoading(false));
  }, [courseId]);

  return (
    <div>
      <SectionHeader eyebrow="Learning" title="Study Materials" subtitle="Course notes, slides, and video lectures." />

      <div className="ax-card mb-3">
        <div className="ax-card__body py-3">
          <label className="ax-label mb-1">Course</label>
          <select className="form-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            {(courses || []).map((c) => <option key={c.id} value={c.id}>{c.courseCode} — {c.courseName}</option>)}
          </select>
        </div>
      </div>

      {(!courses || courses.length === 0) && (
        <EmptyState icon="bi-journal-bookmark" title="You're not enrolled in any courses yet" />
      )}

      {courses && courses.length > 0 && (
        <>
          {loading && <Spinner label="Loading materials…" />}
          {!loading && error && <ErrorAlert message={error} />}

          {!loading && !error && (
            materials.length === 0 ? (
              <EmptyState icon="bi-file-earmark-pdf" title="No materials uploaded for this course yet" />
            ) : (
              <div className="row g-3">
                {materials.map((m) => (
                  <div className="col-md-6 col-lg-4" key={m.id}>
                    <div className="ax-card h-100">
                      <div className="ax-card__body">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <i className={`bi ${TYPE_ICON[m.materialType]} fs-4`} style={{ color: 'var(--ax-navy-800)' }} />
                          <Badge variant="neutral">{m.materialType.replace('_', ' ')}</Badge>
                        </div>
                        <h6 className="mb-1">{m.title}</h6>
                        <div className="text-muted small mb-3">
                          Uploaded {new Date(m.uploadedAt).toLocaleDateString()} by {m.uploadedByName}
                        </div>
                        <a
                          href={m.materialType === 'VIDEO_LINK' ? m.filePathOrUrl : `${import.meta.env.VITE_API_BASE_URL}/${m.filePathOrUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-sm btn-outline-navy w-100"
                        >
                          {m.materialType === 'VIDEO_LINK' ? (
                            <><i className="bi bi-play-btn me-1" /> Watch Video</>
                          ) : (
                            <><i className="bi bi-download me-1" /> Download</>
                          )}
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}
