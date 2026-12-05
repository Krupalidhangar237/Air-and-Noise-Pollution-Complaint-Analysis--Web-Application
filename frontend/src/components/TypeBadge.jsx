import React from 'react';
import { Wind, Volume2 } from 'lucide-react';

export default function TypeBadge({ type }) {
  if (type === 'Air') {
    return (
      <span className="badge badge-air">
        <Wind size={12} /> Air Pollution
      </span>
    );
  }
  if (type === 'Noise') {
    return (
      <span className="badge badge-noise">
        <Volume2 size={12} /> Noise Pollution
      </span>
    );
  }
  return <span className="badge badge-air">{type || 'Pollution'}</span>;
}
