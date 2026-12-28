export type Job = {
  id: string;
  title: string;
  city: string;
  state: string;
  type: string;
};

export type Filters = { keyword: string; location: string; type: string };
export const emptyFilters: Filters = { keyword: '', location: '', type: '' };
const pageSize = 8;

export function locationLabel(job: Job) {
  return `${job.city}, ${job.state}`;
}

function normalize(text: string) {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function searchJobs(jobs: readonly Job[], filters: Filters, requestedPage: number) {
  const words = normalize(filters.keyword).split(' ');
  const location = normalize(filters.location);
  const matches = jobs.filter(job => {
    const title = normalize(job.title);
    return words.every(word => title.includes(word))
      && (!location || [job.state, locationLabel(job)].some(place => normalize(place) === location))
      && (!filters.type || filters.type === job.type);
  });
  const total = matches.length;
  const pages = Math.ceil(total / pageSize);
  const page = Math.max(1, Math.min(requestedPage, pages));
  const start = (page - 1) * pageSize;
  return { total, pages, page, start, items: matches.slice(start, start + pageSize) };
}
