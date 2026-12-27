import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import Field from '../components/Field';
import Modal from '../components/Modal';
import Notice from '../components/Notice';
import useList from '../hooks/useList';
import api, { errorMessage } from '../services/api';
import { JOB_TYPES } from '../constants';

const EMPTY_JOB = {
  title: '', department: '', location: '', type: 'full-time', description: '', requirements: '', skillsRequired: ''
};

const STATUS_BADGES = {
  open: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-gray-100 text-gray-700',
  on_hold: 'bg-amber-100 text-amber-800',
  filled: 'bg-blue-100 text-blue-700'
};

const Jobs = () => {
  const { items: jobs, error, loading, reload } = useList('/jobs');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_JOB);
  const [formError, setFormError] = useState('');

  const input = (name) => ({
    className: 'input-field',
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value })
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs', {
        ...form,
        skillsRequired: form.skillsRequired.split(',').map((s) => s.trim()).filter(Boolean)
      });
      setShowForm(false);
      setForm(EMPTY_JOB);
      setFormError('');
      reload();
    } catch (err) {
      setFormError(errorMessage(err));
    }
  };

  const term = search.trim().toLowerCase();
  const shown = jobs.filter((job) =>
    [job.title, job.department, job.location, ...job.skillsRequired].some((text) => text?.toLowerCase().includes(term))
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> New job
        </button>
      </div>
      <Notice>{error}</Notice>

      <input
        type="search"
        aria-label="Search jobs"
        placeholder="Search by title, department, location or skill"
        className="input-field max-w-md"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {!loading && !error && shown.length === 0 && (
        <p className="text-sm text-gray-500">{jobs.length ? 'No jobs match that search.' : 'No jobs yet.'}</p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {shown.map((job) => (
          <article key={job._id} className="card">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{job.title}</h2>
                <p className="text-sm text-gray-500">
                  {[job.department, JOB_TYPES[job.type], job.location].filter(Boolean).join(', ')}
                </p>
              </div>
              <span className={`status-badge whitespace-nowrap ${STATUS_BADGES[job.status]}`}>{job.status.replace('_', ' ')}</span>
            </div>

            <p className="text-sm text-gray-600 mb-4 line-clamp-3">{job.description}</p>

            {job.salaryRange?.min && (
              <p className="text-sm text-gray-600 mb-4">{job.salaryRange.currency} {job.salaryRange.min} to {job.salaryRange.max}</p>
            )}

            <div className="flex flex-wrap gap-2 mb-4">
              {job.skillsRequired.map((skill) => (
                <span key={skill} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs font-medium">{skill}</span>
              ))}
            </div>

            <p className="text-xs text-gray-500">Posted {new Date(job.createdAt).toLocaleDateString()}</p>
          </article>
        ))}
      </div>

      {showForm && (
        <Modal title="New job" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Notice>{formError}</Notice>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Job title"><input required {...input('title')} /></Field>
              <Field label="Department"><input required {...input('department')} /></Field>
              <Field label="Location"><input {...input('location')} /></Field>
              <Field label="Job type">
                <select {...input('type')}>
                  {Object.entries(JOB_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Description"><textarea required rows={3} {...input('description')} /></Field>
            <Field label="Requirements"><textarea required rows={3} {...input('requirements')} /></Field>
            <Field label="Required skills, separated by commas">
              <input placeholder="React, Node.js, MongoDB" {...input('skillsRequired')} />
            </Field>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Create job</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Jobs;
