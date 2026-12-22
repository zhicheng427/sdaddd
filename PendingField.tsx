interface PendingFieldProps {
  value: string;
  className?: string;
  fallbackText?: string;
}

export function isPendingVerification(value: string): boolean {
  return value.includes('【待查核') || value.includes('【請依');
}

export function hasPendingFields(values: string[]): boolean {
  return values.some((val) => isPendingVerification(val));
}

export function PendingField({
  value,
  className = 'text-[#202522]/90',
  fallbackText = '依主管機關當年度最新公告為準，請透過下方官方連結查詢。',
}: PendingFieldProps) {
  if (isPendingVerification(value)) {
    return <span className="text-[#5A605C]">{fallbackText}</span>;
  }
  return <span className={className}>{value}</span>;
}
