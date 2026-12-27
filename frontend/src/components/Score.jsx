import React from 'react';
import { scoreTone } from '../constants';

const Score = ({ value }) => (
  <span className={`status-badge tabular-nums ${scoreTone(value)}`}>{Math.round(value)}%</span>
);

export default Score;
