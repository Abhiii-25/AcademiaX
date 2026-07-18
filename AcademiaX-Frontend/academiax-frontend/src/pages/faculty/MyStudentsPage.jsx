import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { facultyApi } from '../../api/facultyApi';
import { useFetch } from '../../hooks/useFetch';
import { useDebounce } from '../../hooks/useDebounce';
import { usePagination } from '../../hooks/usePagination';
import SectionHeader from '../../components/common/SectionHeader';
import SearchInput from '../../components/common/SearchInput';
import Spinner from '../../components/common/Spinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export default function MyStudentsPage() {
  const { data, loading, error, refetch } = useFetch(() => facultyApi.getMyStudents(), []);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const filtered = useMemo(() => {
    const list = data || [];
    if (!debouncedSearch.trim()) return list;
    const q = debouncedSearch.trim().toLowerCase();
    return list.filter((s) => s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q));
  }, [data, debouncedSearch]);

  const { page, setPage, totalPages, pageItems } = usePagination(filtered, 10);

  return (
    <div>
      <SectionHeader eyebrow="Teaching" title="My Students" subtitle="Students enrolled in your assigned courses." />

      <div className="ax-card mb-3">
        <div className="ax-card__body py-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search name or roll no…" />
        </div>
      </div>

      {loading && <Spinner label="Loading students…" />}
      {!loading && error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="ax-table-wrap">
          {pageItems.length === 0 ? (
            <EmptyState icon="bi-people" title="No students found" />
          ) : (
            <table className="table ax-table mb-0">
              <thead>
                <tr>
                  <th>Roll No.</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Year / Sem</th>
                  <th>Email</th>
                  <th className="text-end">Progress</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((s) => (
                  <tr key={s.id}>
                    <td><span className="ax-roll">{s.rollNumber}</span></td>
                    <td className="fw-semibold" style={{ color: 'var(--ax-navy-900)' }}>{s.name}</td>
                    <td>{s.departmentName}</td>
                    <td>Y{s.year} / S{s.semester}</td>
                    <td className="text-muted">{s.email}</td>
                    <td className="text-end">
                      <Link to={`/faculty/students/${s.id}/progress`} className="btn btn-sm btn-outline-navy">
                        <i className="bi bi-graph-up-arrow" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
