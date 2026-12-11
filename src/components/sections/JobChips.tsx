import { Location01Icon } from '@hugeicons/react';
import { EMPLOYMENT_TYPE_LABELS, WORK_MODE_LABELS, type JobOpening } from '../../lib/siteContent';

/** Team, location, work mode and type as small chips. */
export function JobChips({ job }: { job: JobOpening }) {
  const chips = [
    job.team,
    job.employmentType && EMPLOYMENT_TYPE_LABELS[job.employmentType],
    job.workMode && WORK_MODE_LABELS[job.workMode],
  ].filter(Boolean) as string[];
  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Role details">
      {job.location && (
        <li className="inline-flex items-center gap-1 px-3 py-1 rounded-pill bg-cream border border-cream-200 text-xs font-semibold text-brown">
          <Location01Icon size={12} /> {job.location}
        </li>
      )}
      {chips.map((c) => (
        <li key={c} className="px-3 py-1 rounded-pill bg-cream border border-cream-200 text-xs font-semibold text-brown">{c}</li>
      ))}
    </ul>
  );
}
