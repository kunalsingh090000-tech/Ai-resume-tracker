import React from 'react';
import { Link } from 'react-router-dom';
import { addDays } from 'date-fns';
import Notice from '../components/Notice';
import Score from '../components/Score';
import useList from '../hooks/useList';
import { STAGES } from '../constants';

const Dashboard = () => {
  const jobs = useList('/jobs');
  const candidates = useList('/candidates');
  const applications = useList('/applications');
  const interviews = useList('/interviews');
  const lists = [jobs, candidates, applications, interviews];

  if (lists.some((list) => list.loading)) return <p className="text-gray-500">Loading…</p>;
  const failed = lists.find((list) => list.error);
  if (failed) return <Notice>{failed.error}</Notice>;

  const now = new Date();
  const nextWeek = addDays(now, 7);
  const soon = interviews.items.filter((i) => {
    const at = new Date(i.scheduledAt);
    return i.status === 'scheduled' && at > now && at < nextWeek;
  });

  const stats = [
    { label: 'Open jobs', value: jobs.items.filter((j) => j.status === 'open').length, to: '/jobs' },
    { label: 'Candidates', value: candidates.items.length, to: '/candidates' },
    { label: 'Applications', value: applications.items.length, to: '/applications' },
    { label: 'Interviews in the next 7 days', value: soon.length, to: '/interviews' }
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      <div className="card p-0 grid grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="p-6 rounded-lg hover:bg-gray-50 transition-colors">
            <span className="block text-3xl font-bold text-gray-900 tabular-nums">{stat.value}</span>
            <span className="block text-sm text-gray-500 mt-1">{stat.label}</span>
          </Link>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent applications</h2>
          <Link to="/applications" className="text-sm text-primary-600 font-medium hover:underline">View all</Link>
        </div>

        {applications.items.length === 0 ? (
          <p className="text-sm text-gray-500">
            No applications yet. Add a candidate, then choose a job for them on the <Link to="/candidates" className="text-primary-600 hover:underline">Candidates</Link> page.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="table-header">Candidate</th>
                  <th className="table-header">Job</th>
                  <th className="table-header">Stage</th>
                  <th className="table-header">Match</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {applications.items.slice(0, 5).map((app) => {
                  const stage = STAGES.find((s) => s.key === app.status);
                  return (
                    <tr key={app._id}>
                      <td className="table-cell">
                        <p className="font-medium text-gray-900">{app.candidate?.firstName} {app.candidate?.lastName}</p>
                        <p className="text-xs text-gray-500">{app.candidate?.email}</p>
                      </td>
                      <td className="table-cell">{app.job?.title}</td>
                      <td className="table-cell"><span className={`status-badge ${stage.badge}`}>{stage.label}</span></td>
                      <td className="table-cell"><Score value={app.matchScore} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
