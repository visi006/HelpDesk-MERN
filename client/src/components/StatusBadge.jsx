export default function StatusBadge({ status }) { return <span className={`badge status-${status?.toLowerCase().replace(' ', '-')}`}>{status}</span>; }
