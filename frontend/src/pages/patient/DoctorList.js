import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { doctorAPI } from '../../services/api';
import DoctorCard from '../../components/common/DoctorCard';
import Spinner, { EmptyState } from '../../components/common/Spinner';
import useDebounce from '../../hooks/useDebounce';

const SPECIALITIES = [
  'All','Cardiologist','Dermatologist','Neurologist','Orthopedist',
  'Pediatrician','Psychiatrist','General Physician','Gynecologist',
  'ENT Specialist','Ophthalmologist',
];

export default function DoctorList() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);

  const [search, setSearch]         = useState(searchParams.get('search') || '');
  const [speciality, setSpeciality] = useState(searchParams.get('speciality') || '');
  const [maxFee, setMaxFee]         = useState('');
  const [minRating, setMinRating]   = useState('');
  const [sortBy, setSortBy]         = useState('averageRating');

  // Debounce search so API is not hit on every keystroke
  const debouncedSearch = useDebounce(search, 400);

  const fetchDoctors = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 9, sortBy };
      if (debouncedSearch) params.search = debouncedSearch;
      if (speciality && speciality !== 'All') params.speciality = speciality;
      if (maxFee)    params.maxFee    = maxFee;
      if (minRating) params.minRating = minRating;

      const { data } = await doctorAPI.getAll(params);
      setDoctors(data.data || []);
      setTotal(data.pagination?.total || 0);
    } catch { } finally { setLoading(false); }
  }, [debouncedSearch, speciality, maxFee, minRating, sortBy]);

  useEffect(() => { fetchDoctors(1); setPage(1); }, [fetchDoctors]);

  const clearFilters = () => {
    setSearch(''); setSpeciality(''); setMaxFee('');
    setMinRating(''); setSortBy('averageRating');
  };

  return (
    <div className="page-container">
      <h1 className="section-title">Find Doctors</h1>
      <div className="flex flex-col lg:flex-row gap-6">

        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <div className="card space-y-5 sticky top-20">
            <div>
              <label className="label">Search</label>
              <input className="input text-sm" placeholder="Doctor name..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div>
              <label className="label">Speciality</label>
              <select className="select text-sm" value={speciality} onChange={e => setSpeciality(e.target.value)}>
                {SPECIALITIES.map(s => <option key={s} value={s === 'All' ? '' : s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Max Fee (₹)</label>
              <input className="input text-sm" type="number" placeholder="e.g. 1000"
                value={maxFee} onChange={e => setMaxFee(e.target.value)} />
            </div>
            <div>
              <label className="label">Min Rating</label>
              <select className="select text-sm" value={minRating} onChange={e => setMinRating(e.target.value)}>
                <option value="">Any</option>
                {[3, 3.5, 4, 4.5].map(r => <option key={r} value={r}>★ {r}+</option>)}
              </select>
            </div>
            <div>
              <label className="label">Sort By</label>
              <select className="select text-sm" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="averageRating">Highest Rated</option>
                <option value="fees">Lowest Fee</option>
                <option value="experience">Most Experienced</option>
              </select>
            </div>
            <button onClick={clearFilters} className="btn-secondary w-full justify-center text-sm">
              Clear Filters
            </button>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-500 text-sm">{total} doctor{total !== 1 ? 's' : ''} found</p>
          </div>
          {loading
            ? <Spinner center />
            : doctors.length === 0
              ? <EmptyState icon="🔍" title="No doctors found" message="Try adjusting your filters" />
              : (
                <>
                  <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {doctors.map(d => <DoctorCard key={d._id} doctor={d} />)}
                  </div>
                  {total > 9 && (
                    <div className="flex justify-center gap-2 mt-8">
                      <button disabled={page === 1}
                        onClick={() => { const p = page - 1; setPage(p); fetchDoctors(p); }}
                        className="btn-secondary btn-sm">← Prev</button>
                      <span className="px-4 py-1.5 text-sm text-gray-600">Page {page}</span>
                      <button disabled={doctors.length < 9}
                        onClick={() => { const p = page + 1; setPage(p); fetchDoctors(p); }}
                        className="btn-secondary btn-sm">Next →</button>
                    </div>
                  )}
                </>
              )}
        </div>
      </div>
    </div>
  );
}
