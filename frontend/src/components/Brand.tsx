import Link from 'next/link'

export default function Brand({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 font-bold text-ink no-underline">
      <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-[10px] bg-ink font-display text-[13px] tracking-tight text-[#f6f1e8]">
        MP
      </span>
      <span>Mini PM</span>
    </Link>
  )
}
