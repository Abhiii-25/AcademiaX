import { useMemo } from 'react';
import { timetableApi } from '../../api/timetableApi';
import { useFetch } from '../../hooks/useFetch';
import SectionHeader from '../../components/common/SectionHeader';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import { DAYS_OF_WEEK } from '../../utils/constants';

export default function FacultyTimetablePage() {
  const { data, loading, error, refetch } = useFetch(() => timetableApi.getMyTimetable(), []);

  const byDay = useMemo(() => {
    const map = Object.fromEntries(DAYS_OF_WEEK.map((d) => [d, []]));
    (data || []).forEach((t) => map[t.dayOfWeek]?.push(t));
    Object.values(map).forEach((list) => list.sort((a, b) => a.startTime.localeCompare(b.startTime)));
    return map;
  }, [data]);

  return (
    <div>
      <SectionHeader eyebrow="Teaching" title="My Timetable" subtitle="Your weekly class schedule." />

      {loading && <Spinner label="Loading timetable…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        (data || []).length === 0 ? (
          <EmptyState icon="bi-calendar-week" title="No classes scheduled" message="Your timetable will appear here once the admin assigns your slots." />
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
                        <div className="small text-muted"><i className="bi bi-geo-alt me-1" />{t.room}</div>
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
