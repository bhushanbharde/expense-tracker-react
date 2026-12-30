// Shared helpers used by Profile feature components.

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

export function formatLastSynced(value) {
  if (!value) return 'Not yet synced';

  let date;

  if (typeof value?.toDate === 'function') {
    date = value.toDate();
  } else if (typeof value === 'object' && value?.seconds) {
    date = new Date(value.seconds * 1000);
  } else if (typeof value === 'number') {
    date = new Date(value < 100000000000 ? value * 1000 : value);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) {
    return 'Not available';
  }

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
