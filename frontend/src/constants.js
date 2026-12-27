export const STAGES = [
  { key: 'applied', label: 'Applied', badge: 'bg-gray-100 text-gray-700' },
  { key: 'screening', label: 'Screening', badge: 'bg-blue-100 text-blue-700' },
  { key: 'shortlisted', label: 'Shortlisted', badge: 'bg-emerald-100 text-emerald-700' },
  { key: 'interview', label: 'Interview', badge: 'bg-amber-100 text-amber-800' },
  { key: 'offer', label: 'Offer', badge: 'bg-purple-100 text-purple-700' },
  { key: 'hired', label: 'Hired', badge: 'bg-green-100 text-green-700' },
  { key: 'rejected', label: 'Rejected', badge: 'bg-red-100 text-red-700' }
];

export const JOB_TYPES = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  contract: 'Contract',
  internship: 'Internship'
};

// Same cut-offs as match_endpoint in ai-service/app.py.
export const scoreTone = (score) =>
  score >= 25 ? 'bg-emerald-100 text-emerald-700'
    : score >= 10 ? 'bg-amber-100 text-amber-800'
      : 'bg-gray-100 text-gray-700';
