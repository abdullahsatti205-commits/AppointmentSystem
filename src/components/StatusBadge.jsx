import { Badge } from '@/components/ui/badge'

export function StatusBadge({ status }) {
  const tone = status === 'Confirmed'
    ? 'border-transparent bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
    : status === 'Cancelled' || status === 'Declined'
      ? 'border-transparent bg-rose-100 text-rose-800 hover:bg-rose-100'
      : 'border-transparent bg-amber-100 text-amber-900 hover:bg-amber-100'
  return <Badge className={tone}>{status === 'Pending' ? 'Awaiting confirmation' : status}</Badge>
}
