import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { nameFromFile } from './pages/Candidates';
import { byMonth } from './pages/Analytics';

jest.mock('./services/api', () => ({ __esModule: true, default: {}, errorMessage: () => '' }));

test('a visitor without a session gets the sign-in form, with no admin role on offer', async () => {
  render(<App />);
  expect(await screen.findByLabelText('Email')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sign up' }));
  expect(await screen.findByLabelText('Role')).toBeInTheDocument();
  expect(screen.queryByText('Admin')).toBeNull();
});

test('nameFromFile', () => {
  expect(nameFromFile('Jane_Doe-Resume.pdf')).toEqual({ firstName: 'Jane', lastName: 'Doe' });
  expect(nameFromFile('resume.pdf')).toEqual({ firstName: '', lastName: '' });
});

test('byMonth covers six months, across a year boundary, counting real applications', () => {
  const months = byMonth([
    { appliedAt: '2026-01-15T12:00:00', status: 'hired' },
    { appliedAt: '2025-12-15T12:00:00', status: 'applied' },
    { appliedAt: '2025-01-15T12:00:00', status: 'hired' }
  ], new Date('2026-01-31T12:00:00'));
  expect(months).toHaveLength(6);
  expect(months[4]).toEqual({ month: 'Dec 2025', applications: 1, hired: 0 });
  expect(months[5]).toEqual({ month: 'Jan 2026', applications: 1, hired: 1 });
});
