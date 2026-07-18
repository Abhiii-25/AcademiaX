import { useEffect, useMemo, useState } from 'react';
import { studentApi } from '../../api/studentApi';
import { timetableApi } from '../../api/timetableApi';
import { extractErrorMessage } from '../../api/axiosInstance';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import { DAYS_OF_WEEK } from '../../utils/constants';

export default function StudentTimetablePage() {
  const { data: profile } = useFetch(() => studentApi.getMyProfile(), []);

  const [entries, setEntries] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    setError('');
    timetableApi.filter({ departmentId: profile.departmentId, year: undefined, semester: profile.semester })
      .then((res) => setEntries(res.data.data))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load timetable')))
      .finally(() => setLoading(false));
  }, [profile]);

  const byDay = useMemo(() => {
    const map = Object.fromEntries(DAYS_OF_WEEK.map((d) => [d, []]));
    (entries || []).forEach((t) => map[t.dayOfWeek]?.push(t));
    Object.values(map).forEach((list) => list.sort((a, b) => a.startTime.localeCompare(b.startTime)));
    return map;
  }, [entries]);

  return (
    <div>
      <SectionHeader eyebrow="Learning" title="My Timetable" subtitle={profile ? `${profile.departmentName} · Year ${profile.year} · Semester ${profile.semester}` : ''} />

      {loading && <Spinner label="Loading timetable…" />}
      {!loading && error && <ErrorAlert message={error} />}

      {!loading && !error && entries && (
        entries.length === 0 ? (
          <EmptyState icon="bi-calendar-week" title="No timetable published yet" />
        ) : (
          <div className="row g-3">
            {DAYS_OF_WEEK.filter((d) => byDay[d].length > 0).map((day) => (
              <div className="col-md-6 col-lg-4" key={day}>
                <div className="ax-card h-100">
                  <div className="ax-card__header"><h6 className="mb-0">{day.charAt(0) + day.slice(1).toLowerCase()}</h6></div>
                  <div className="ax-card__body">
                    {byDay[day].map((t, idx) => (
                      <div key={t.id} className={idx > 0 ? 'pt-3 mt-3' : ''} style={idx > 0 ? { borderTop: '1px solid var(--ax-border)' } : {}}>
                        <div className="small text-muted mb-1">{t.startTime?.slice(0, 5)} – {t.endTime?.slice(0, 5)}</div>
                        <div className="fw-semibold small" style={{ color: 'var(--ax-navy-900)' }}>{t.courseCode} — {t.courseName}</div>
                        <div className="small text-muted"><i className="bi bi-person me-1" />{t.facultyName} · <i className="bi bi-geo-alt me-1" />{t.room}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
