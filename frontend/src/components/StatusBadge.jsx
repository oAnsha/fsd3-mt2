function StatusBadge({ status }) {
  const normalized = (status || 'Open').toLowerCase();

  let badgeClass = 'status-badge status-open';
  if (normalized === 'claimed') {
    badgeClass = 'status-badge status-claimed';
  } else if (normalized === 'returned') {
    badgeClass = 'status-badge status-returned';
  }

  return (
    <span className={badgeClass}>
      <span className="status-dot" aria-hidden="true" />
      {status || 'Open'}
    </span>
  );
}

export default StatusBadge;
