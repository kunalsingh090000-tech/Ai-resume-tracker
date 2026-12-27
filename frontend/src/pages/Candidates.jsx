import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import Field from '../components/Field';
import Modal from '../components/Modal';
import Notice from '../components/Notice';
import useList from '../hooks/useList';
import api, { errorMessage } from '../services/api';

// The parser does not extract names, so the form starts from the file name: "Jane_Doe-Resume.pdf" gives Jane Doe.
export const nameFromFile = (filename) => {
  const [firstName = '', ...rest] = filename
    .replace(/\.[^.]+$/, '')
    .split(/[\s_.-]+/)
    .filter((word) => word && !/^(resume|cv|final|\d+)$/i.test(word));
  return { firstName, lastName: rest.join(' ') };
};

const Candidates = () => {
  const { items: candidates, error, loading, reload } = useList('/candidates');
  const jobs = useList('/jobs');
  const [showUpload, setShowUpload] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(null);
  const [formError, setFormError] = useState('');
  const [applied, setApplied] = useState({});

  const closeUpload = () => {
    setShowUpload(false);
    setDraft(null);
    setFormError('');
  };

  const parseFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError('The file must be smaller than 5 MB.');
      return;
    }

    setBusy(true);
    setFormError('');
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const { data } = await api.post('/ai/parse-resume', formData);
      const { email, phone, skills, raw_text, filename } = data.data;
      setDraft({ ...nameFromFile(filename), email: email || '', phone: phone || '', skills, resumeText: raw_text });
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const saveCandidate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/candidates', { data: JSON.stringify(draft) });
      closeUpload();
      reload();
    } catch (err) {
      setFormError(errorMessage(err));
    }
  };

  const apply = async (candidate, job) => {
    try {
      const { data } = await api.post('/applications', { candidate, job });
      setApplied({ ...applied, [candidate]: `Added to ${data.job.title}: ${Math.round(data.matchScore)}% match` });
    } catch (err) {
      setApplied({ ...applied, [candidate]: errorMessage(err) });
    }
  };

  const input = (name) => ({
    className: 'input-field',
    value: draft[name],
    onChange: (e) => setDraft({ ...draft, [name]: e.target.value })
  });

  const openJobs = jobs.items.filter((job) => job.status === 'open');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Candidates</h1>
        <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
          <Upload size={18} /> Upload resume
        </button>
      </div>
      <Notice>{error || jobs.error}</Notice>

      {!loading && !error && candidates.length === 0 && (
        <p className="text-sm text-gray-500">No candidates yet. Upload a resume to add the first one.</p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {candidates.map((candidate) => (
          <article key={candidate._id} className="card flex flex-col gap-4">
            <div className="min-w-0">
              <h2 className="font-semibold text-gray-900 truncate">{candidate.firstName} {candidate.lastName}</h2>
              {candidate.currentRole && <p className="text-sm text-gray-500">{candidate.currentRole}</p>}
              <p className="text-sm text-gray-600 truncate mt-1">{candidate.email}</p>
              {candidate.phone && <p className="text-sm text-gray-600">{candidate.phone}</p>}
              {candidate.location && <p className="text-sm text-gray-600">{candidate.location}</p>}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {candidate.skills.slice(0, 8).map((skill) => (
                <span key={skill} className="px-2 py-0.5 bg-primary-50 text-primary-700 rounded text-xs font-medium">{skill}</span>
              ))}
              {candidate.skills.length > 8 && <span className="px-2 py-0.5 text-gray-600 text-xs">+{candidate.skills.length - 8} more</span>}
            </div>

            <div className="mt-auto">
              <select
                aria-label={`Add ${candidate.firstName} ${candidate.lastName} to a job`}
                className="input-field"
                value=""
                disabled={openJobs.length === 0}
                onChange={(e) => apply(candidate._id, e.target.value)}
              >
                <option value="" disabled>{openJobs.length ? 'Add to a job…' : 'No open jobs'}</option>
                {openJobs.map((job) => <option key={job._id} value={job._id}>{job.title}</option>)}
              </select>
              <p role="status" className="text-sm text-gray-600 mt-2 empty:hidden">{applied[candidate._id]}</p>
            </div>
          </article>
        ))}
      </div>

      {showUpload && (
        <Modal title={draft ? 'Check the details' : 'Upload a resume'} onClose={closeUpload}>
          {!draft ? (
            <div className="space-y-4">
              <Notice>{formError}</Notice>
              <Field label="PDF or DOCX, up to 5 MB">
                <input type="file" accept=".pdf,.docx" onChange={parseFile} disabled={busy} className="input-field" />
              </Field>
              <div className="flex items-center justify-between">
                <p role="status" className="text-sm text-gray-500">{busy && 'Reading the resume…'}</p>
                <button type="button" onClick={closeUpload} className="btn-secondary">Cancel</button>
              </div>
            </div>
          ) : (
            <form onSubmit={saveCandidate} className="space-y-4">
              <Notice>{formError}</Notice>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="First name"><input required {...input('firstName')} /></Field>
                <Field label="Last name"><input required {...input('lastName')} /></Field>
                <Field label="Email"><input required type="email" {...input('email')} /></Field>
                <Field label="Phone"><input {...input('phone')} /></Field>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Skills found</p>
                <p className="text-sm text-gray-600">{draft.skills.join(', ') || 'None from the known skills list'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Resume text</p>
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg max-h-32 overflow-y-auto whitespace-pre-wrap">
                  {draft.resumeText || 'No text found. A scanned PDF has no text to read.'}
                </p>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setDraft(null)} className="btn-secondary">Choose another file</button>
                <button type="submit" className="btn-primary">Save candidate</button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
};

export default Candidates;
