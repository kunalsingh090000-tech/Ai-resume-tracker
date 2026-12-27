import React, { useState } from 'react';
import Notice from '../components/Notice';
import Score from '../components/Score';
import useList from '../hooks/useList';
import api, { errorMessage } from '../services/api';
import { STAGES } from '../constants';

const Applications = () => {
  const { items: applications, error, loading, reload } = useList('/applications');
  const [filter, setFilter] = useState('all');
  const [updateError, setUpdateError] = useState('');

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/applications/${id}/status`, { status });
      setUpdateError('');
      reload();
    } catch (err) {
      setUpdateError(errorMessage(err));
    }
  };

  const shown = filter === 'all' ? applications : applications.filter((a) => a.status === filter);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
      <Notice>{error || updateError}</Notice>

      <div className="flex flex-wrap gap-2">
        {[{ key: 'all', label: 'All' }, ...STAGES].map((stage) => {
          const count = stage.key === 'all' ? applications.length : applications.filter((a) => a.status === stage.key).length;
          return (
            <button
              key={stage.key}
              onClick={() => setFilter(stage.key)}
              aria-pressed={filter === stage.key}
              className={filter === stage.key ? 'btn-primary' : 'btn-secondary'}
            >
              {stage.label} <span className="tabular-nums opacity-75">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="card p-0 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="table-header">Candidate</th>
              <th className="table-header">Job</th>
              <th className="table-header">Match</th>
              <th className="table-header">Applied</th>
              <th className="table-header">Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {shown.map((app) => (
              <tr key={app._id}>
                <td className="table-cell">
                  <p className="font-medium text-gray-900">{app.candidate?.firstName} {app.candidate?.lastName}</p>
                  <p className="text-xs text-gray-500">{app.candidate?.email}</p>
                </td>
                <td className="table-cell">{app.job?.title}</td>
                <td className="table-cell"><Score value={app.matchScore} /></td>
                <td className="table-cell">{new Date(app.appliedAt).toLocaleDateString()}</td>
                <td className="table-cell">
                  <select
                    aria-label={`Stage for ${app.candidate?.firstName} ${app.candidate?.lastName}`}
                    value={app.status}
                    onChange={(e) => updateStatus(app._id, e.target.value)}
                    className="input-field w-auto"
                  >
                    {STAGES.map((stage) => <option key={stage.key} value={stage.key}>{stage.label}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !error && shown.length === 0 && (
          <p className="p-6 text-sm text-gray-500">No applications {filter === 'all' ? 'yet' : 'at this stage'}.</p>
        )}
      </div>
    </div>
  );
};

export default Applications;
