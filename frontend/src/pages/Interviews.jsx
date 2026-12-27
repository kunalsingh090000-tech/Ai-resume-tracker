import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { addDays, format, startOfWeek } from 'date-fns';
import Field from '../components/Field';
import Modal from '../components/Modal';
import Notice from '../components/Notice';
import useList from '../hooks/useList';
import api, { errorMessage } from '../services/api';

const TYPES = { video: 'Video', phone: 'Phone', 'in-person': 'In person', technical: 'Technical', final: 'Final' };
const EMPTY_INTERVIEW = { application: '', scheduledAt: '', duration: 60, type: 'video', location: '' };

const Interviews = () => {
  const { items: interviews, error, loading, reload } = useList('/interviews');
  const applications = useList('/applications');
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date()));
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_INTERVIEW);
  const [formError, setFormError] = useState('');

  const weekEnd = addDays(weekStart, 7);
  const thisWeek = interviews.filter((i) => {
    const at = new Date(i.scheduledAt);
    return at >= weekStart && at < weekEnd;
  });
  const active = applications.items.filter((a) => a.candidate && a.job && !['hired', 'rejected'].includes(a.status));

  const input = (name) => ({
    className: 'input-field',
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value })
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const application = active.find((a) => a._id === form.application);
    const scheduledAt = new Date(form.scheduledAt);
    try {
      await api.post('/interviews', {
        ...form,
        candidate: application.candidate._id,
        job: application.job._id,
        scheduledAt: scheduledAt.toISOString()
      });
      setShowForm(false);
      setForm(EMPTY_INTERVIEW);
      setFormError('');
      setWeekStart(startOfWeek(scheduledAt));
      reload();
    } catch (err) {
      setFormError(errorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Interviews</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Schedule interview
        </button>
      </div>
      <Notice>{error || applications.error}</Notice>

      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <button aria-label="Previous week" onClick={() => setWeekStart(addDays(weekStart, -7))} className="btn-secondary px-2">
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Next week" onClick={() => setWeekStart(addDays(weekStart, 7))} className="btn-secondary px-2">
            <ChevronRight size={18} />
          </button>
          <h2 className="font-semibold text-gray-900 ml-2">
            {format(weekStart, 'MMM d')} to {format(addDays(weekStart, 6), 'MMM d, yyyy')}
          </h2>
        </div>

        {!loading && !error && thisWeek.length === 0 && (
          <p className="text-sm text-gray-500">No interviews this week.</p>
        )}

        <ul className="divide-y divide-gray-100">
          {thisWeek.map((interview) => (
            <li key={interview._id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
              <div className="w-28">
                <p className="font-semibold text-gray-900">{format(new Date(interview.scheduledAt), 'EEE d, HH:mm')}</p>
                <p className="text-xs text-gray-500">{interview.duration} min</p>
              </div>
              <div className="flex-1 min-w-[12rem]">
                <p className="font-medium text-gray-900">{interview.candidate?.firstName} {interview.candidate?.lastName}</p>
                <p className="text-sm text-gray-500">
                  {[interview.job?.title, TYPES[interview.type], interview.location].filter(Boolean).join(', ')}
                </p>
              </div>
              <span className={`status-badge ${
                interview.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                interview.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {interview.status.replace('_', ' ')}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {showForm && (
        <Modal title="Schedule interview" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Notice>{formError}</Notice>
            <Field label="Application">
              <select required {...input('application')}>
                <option value="" disabled>{active.length ? 'Choose…' : 'No active applications'}</option>
                {active.map((a) => (
                  <option key={a._id} value={a._id}>{a.candidate.firstName} {a.candidate.lastName}, {a.job.title}</option>
                ))}
              </select>
            </Field>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Date and time"><input required type="datetime-local" {...input('scheduledAt')} /></Field>
              <Field label="Length in minutes"><input required type="number" min="5" {...input('duration')} /></Field>
              <Field label="Type">
                <select {...input('type')}>
                  {Object.entries(TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </Field>
              <Field label="Room or video link"><input {...input('location')} /></Field>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Schedule</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Interviews;
