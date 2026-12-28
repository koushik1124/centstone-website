'use client';

import { useRef, useState } from 'react';
import ResumeHandoffButton from '@/components/ResumeHandoffButton';
import { emptyFilters, locationLabel, searchJobs, type Filters, type Job } from '@/lib/job-search';
import styles from './positions.module.css';

function options(values: string[]) {
  return [...new Set(values)].sort().map(value => <option key={value}>{value}</option>);
}

function Position({ job }: { job: Job }) {
  const [expanded, setExpanded] = useState(false);
  const place = locationLabel(job);
  const details = `interest-${job.id}`;
  return (
    <li>
      <div className={styles.row}>
        <div>
          <h3>{job.title}</h3>
          <p className={styles.meta}>
            <span>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.8" />
              </svg>
              {place}
            </span>
            <span>{job.type}</span>
          </p>
        </div>
        <button type="button" className={styles.link} aria-expanded={expanded}
          aria-controls={details} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Hide details' : 'View details'}
          <span className="sr-only"> for {job.title} in {place}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className={styles.details} id={details} inert={!expanded}>
        <div>
          <p>Interested in working in {job.city}? Share your resume with our recruitment team.
            We’ve filled in the role and industry for you. You can edit both before sending.</p>
          <p>Sharing your resume expresses interest. It does not submit a formal application.</p>
          <ResumeHandoffButton label="Share your resume" variant="primary"
            interest={{ industry: 'Healthcare', role: `${job.title} (${place})` }} />
        </div>
      </div>
    </li>
  );
}

export default function OpenPositions({ jobs, snapshotDate }: { jobs: Job[]; snapshotDate: string }) {
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const results = useRef<HTMLParagraphElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const { total, pages, items, start } = searchJobs(jobs, filters, page);
  const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

  function update(changes: Partial<Filters>) {
    setFilters({ ...filters, ...changes });
    setPage(1);
  }

  function clear() {
    update(emptyFilters);
    search.current?.focus();
  }

  function goTo(next: number) {
    setPage(next);
    requestAnimationFrame(() => {
      results.current?.focus({ preventScroll: true });
      results.current?.scrollIntoView({ block: 'start' });
    });
  }

  return (
    <section id="open-positions" className={`frame ${styles.positions}`} aria-labelledby="positions-title">
      <h2 id="positions-title">Explore Open Positions</h2>
      <p className={styles.date}>Featured opportunities · Updated <time dateTime={snapshotDate}>{date.format(new Date(snapshotDate))}</time></p>
      <p>Please contact our recruitment team to confirm availability.</p>

      <div role="search" aria-label="Open positions" className={styles.filters}>
        <label>Job title or keyword
          <input ref={search} type="search" name="keyword" autoComplete="off" placeholder="Search positions"
            value={filters.keyword} onChange={e => update({ keyword: e.target.value })} />
        </label>
        <label>Location
          <select name="location" value={filters.location} onChange={e => update({ location: e.target.value })}>
            <option value="">All locations</option>
            <optgroup label="States">{options(jobs.map(job => job.state))}</optgroup>
            <optgroup label="Cities">{options(jobs.map(locationLabel))}</optgroup>
          </select>
        </label>
        <label>Employment type
          <select name="type" value={filters.type} onChange={e => update({ type: e.target.value })}>
            <option value="">All types</option>
            {options(jobs.map(job => job.type))}
          </select>
        </label>
        <button type="button" className={styles.link} onClick={clear}>Clear filters</button>
      </div>

      <p className={styles.count} ref={results} tabIndex={-1} role="status" aria-atomic="true">
        {total ? `Showing ${start + 1}–${start + items.length} of ${total} ${total === 1 ? 'position' : 'positions'}` : 'No matching positions'}
      </p>
      {total ? (
        <ul className={styles.list}>
          {items.map(job => <Position key={job.id} job={job} />)}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>Try a shorter keyword or choose another location or employment type.</p>
          <button type="button" className={styles.link} onClick={clear}>Show all positions →</button>
        </div>
      )}
      {pages > 1 && (
        <div role="navigation" aria-label="Position pages" className={styles.pages}>
          <button type="button" disabled={page === 1} onClick={() => goTo(page - 1)}>Previous</button>
          {Array.from({ length: pages }, (_, i) => (
            <button type="button" key={i} aria-current={page === i + 1 ? 'page' : undefined}
              aria-label={`Page ${i + 1}`} onClick={() => goTo(i + 1)}>{i + 1}</button>
          ))}
          <button type="button" disabled={page === pages} onClick={() => goTo(page + 1)}>Next</button>
        </div>
      )}
    </section>
  );
}
