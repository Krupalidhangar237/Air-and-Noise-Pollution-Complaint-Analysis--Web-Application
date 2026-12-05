import React from 'react';
import { Clock, AlertCircle, PlayCircle, CheckCircle2, XCircle } from 'lucide-react';

export default function StatusBadge({ status }) {
  switch (status) {
    case 'Submitted':
      return (
        <span className="badge badge-status-submitted">
          <Clock size={12} /> Submitted
        </span>
      );
    case 'Under Review':
      return (
        <span className="badge badge-status-under-review">
          <AlertCircle size={12} /> Under Review
        </span>
      );
    case 'In Progress':
      return (
        <span className="badge badge-status-in-progress">
          <PlayCircle size={12} /> In Progress
        </span>
      );
    case 'Resolved':
      return (
        <span className="badge badge-status-resolved">
          <CheckCircle2 size={12} /> Resolved
        </span>
      );
    case 'Rejected':
      return (
        <span className="badge badge-status-rejected">
          <XCircle size={12} /> Rejected
        </span>
      );
    default:
      return <span className="badge badge-status-submitted">{status || 'Unknown'}</span>;
  }
}
