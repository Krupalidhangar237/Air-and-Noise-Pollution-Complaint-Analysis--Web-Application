import React from 'react';
import { AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react';

export default function SeverityBadge({ severity }) {
  switch (severity) {
    case 'High':
    case 'Urgent':
      return (
        <span className="badge badge-sev-high">
          <AlertTriangle size={12} /> {severity}
        </span>
      );
    case 'Medium':
      return (
        <span className="badge badge-sev-med">
          <AlertCircle size={12} /> Medium
        </span>
      );
    case 'Low':
      return (
        <span className="badge badge-sev-low">
          <CheckCircle size={12} /> Low
        </span>
      );
    default:
      return <span className="badge badge-sev-med">{severity || 'Unrated'}</span>;
  }
}
