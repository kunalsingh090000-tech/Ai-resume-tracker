import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, startOfMonth, subMonths } from 'date-fns';
import Notice from '../components/Notice';
import useList from '../hooks/useList';
import { STAGES } from '../constants';

// The last six months, counted by the month in which the application came in.
export const byMonth = (applications, today = new Date()) =>
  Array.from({ length: 6 }, (_, i) => {
    const key = format(subMonths(startOfMonth(today), 5 - i), 'MMM yyyy');
    const inMonth = applications.filter((a) => format(new Date(a.appliedAt), 'MMM yyyy') === key);
    return { month: key, applications: inMonth.length, hired: inMonth.filter((a) => a.status === 'hired').length };
  });

const Analytics = () => {
  const { items, error, loading } = useList('/applications');

  if (loading) return <p className="text-gray-500">Loading…</p>;

  const byStage = STAGES.map((stage) => ({
    name: stage.label,
    count: items.filter((a) => a.status === stage.key).length
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
      <Notice>{error}</Notice>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Applications by stage</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={byStage}>
            <CartesianGrid vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" name="Applications" fill="#1f7053" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900">Applications by month received</h2>
        <p className="text-sm text-gray-500 mb-6">Hired counts the applications from that month that ended in a hire.</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={byMonth(items)}>
            <CartesianGrid vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="applications" name="Applications" fill="#1f7053" />
            <Bar dataKey="hired" name="Hired" fill="#d9902f" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Analytics;
