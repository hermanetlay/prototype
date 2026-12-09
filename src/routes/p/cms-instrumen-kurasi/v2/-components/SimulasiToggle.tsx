import { cn } from '@/shared/lib/cn'

/** Floating toggle for the list 500 state. */
export function SimulasiToggle({ error, onToggle }: { error: boolean; onToggle: () => void }) {
  return (
    <div className="fixed bottom-4 left-1/2 z-[54] -translate-x-1/2 rounded-full bg-gray-90 p-2 text-body-sm text-text-inverse shadow-xl">
      <button
        onClick={onToggle}
        className={cn(
          'rounded-full px-3 py-1 text-helper font-semibold',
          error ? 'bg-critical text-text-inverse' : 'bg-white/15',
        )}
      >
        Simulasi galat daftar: {error ? 'nyala' : 'mati'}
      </button>
    </div>
  )
}
