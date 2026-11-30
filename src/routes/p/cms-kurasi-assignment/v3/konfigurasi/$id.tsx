import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { toast } from '@/shared/ui/Toast'
import { ApiError, konfigurasiDetailQuery, useUpdateKonfigurasi, type KonfigurasiDetail, type KonfigurasiValuesBody } from '../-queries'
import { Alert } from '../-components/Modal'
import {
  KonfigurasiValuesFields,
  VALUE_LABELS,
  emptyValues,
  requiredErrors,
  type FormErrors,
} from '../-components/KonfigurasiFields'
import { useNames } from '../-components/names'

export const Route = createFileRoute('/p/cms-kurasi-assignment/v3/konfigurasi/$id')({
  validateSearch: (s: Record<string, unknown>): { edit?: boolean } => ({
    edit: s.edit === true || s.edit === '1' || s.edit === 'true' ? true : undefined,
  }),
  component: Page,
})

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })

function Page() {
  const { id } = Route.useParams()
  const { edit } = Route.useSearch()
  const navigate = Route.useNavigate()
  const q = useQuery(konfigurasiDetailQuery(id))

  if (q.isLoading) {
    return (
      <Card>
        <div className="flex flex-col gap-2 p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-8 animate-pulse rounded bg-gray-10" />
          ))}
        </div>
      </Card>
    )
  }
  if (q.isError) {
    const notFound = q.error instanceof ApiError && q.error.status === 404
    return (
      <Card>
        <div className="px-6 py-16 text-center">
          <p className="text-body font-semibold">{notFound ? 'Konfigurasi Kurasi tidak ditemukan.' : 'Gagal memuat konfigurasi.'}</p>
          <div className="mt-3 flex justify-center gap-4 text-body-sm font-semibold text-interactive">
            {!notFound ? <button onClick={() => q.refetch()}>Coba lagi</button> : null}
            <Link to="/p/cms-kurasi-assignment/v3/konfigurasi" search={{ limit: 20, page: 1 }}>Kembali ke Konfigurasi Kurasi</Link>
          </div>
        </div>
      </Card>
    )
  }
  const p = q.data!
  return (
    <>
      <Header p={p} />
      {edit ? (
        <EditCard
          key={p.updated_at}
          p={p}
          onDone={() => {
            toast('Perubahan disimpan.')
            navigate({ search: {} })
          }}
          onCancel={() => navigate({ search: {} })}
        />
      ) : (
        <ViewCard p={p} onEdit={() => navigate({ search: { edit: true } })} />
      )}
    </>
  )
}

function Header({ p }: { p: KonfigurasiDetail }) {
  const names = useNames()
  const row = (k: string, v: React.ReactNode) => (
    <div>
      <dt className="text-helper text-text-subdued">{k}</dt>
      <dd className="mt-1 text-body-sm font-semibold">{v}</dd>
    </div>
  )
  return (
    <Card>
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-heading-lg font-semibold">{p.nama}</h2>
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-4">
          {row('Jenjang', names.jenjang(p.jenjang_id))}
          {row('Tipe Materi', p.tipe_materi)}
          {row('Diubah terakhir', `${fmt(p.updated_at)} oleh ${p.updated_by}`)}
        </dl>
        <p className="mt-4 text-helper text-text-subdued">Nama, jenjang, dan tipe materi tidak dapat diubah setelah disimpan.</p>
      </div>
    </Card>
  )
}

function ViewCard({ p, onEdit }: { p: KonfigurasiDetail; onEdit: () => void }) {
  const names = useNames()
  const v = p.values
  const show = (k: keyof KonfigurasiValuesBody) => {
    const val = v[k]
    if (!val) return <span className="font-normal text-text-subdued">—</span>
    if (k.startsWith('institusi')) return names.inst(val)
    if (k.startsWith('kelompok')) return names.kel(val)
    return val
  }
  return (
    <Card>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-heading-lg font-semibold">Nilai Penugasan</h2>
          <Button onClick={onEdit}>Ubah</Button>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-4">
          {(Object.keys(VALUE_LABELS) as (keyof KonfigurasiValuesBody)[]).map((k) => (
            <div key={k}>
              <dt className="text-helper text-text-subdued">{VALUE_LABELS[k]}</dt>
              <dd className="mt-1 text-body-sm font-semibold">{show(k)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  )
}

function EditCard({
  p,
  onDone,
  onCancel,
}: {
  p: KonfigurasiDetail
  onDone: () => void
  onCancel: () => void
}) {
  const update = useUpdateKonfigurasi(p.id)
  const [values, setValues] = useState<KonfigurasiValuesBody>({ ...emptyValues(), ...p.values })
  const [errors, setErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  useEffect(() => window.scrollTo({ top: 0 }), [])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const errs = requiredErrors(values)
    setErrors(errs)
    if (Object.keys(errs).length) {
      setFormError('Semua isian wajib diisi')
      return
    }
    update.mutate(values, {
      onSuccess: () => onDone(),
      onError: (err) => setFormError(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.'),
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <Card>
        <div className="p-6">
          <h2 className="text-heading-lg font-semibold">Ubah Nilai Penugasan</h2>
          <div className="mb-4 mt-3 flex flex-col gap-3">
            <Alert tone="informational">
              Perubahan tidak mengubah materi yang sudah ditugaskan.
            </Alert>
          </div>
          <KonfigurasiValuesFields
            values={values}
            set={(patch) => setValues((v) => ({ ...v, ...patch }))}
            jenjangId={p.jenjang_id}
            tipe={p.tipe_materi}
            errors={errors}
          />
          {formError ? (
            <div className="mt-4">
              <Alert tone="critical" title="Gagal menyimpan perubahan.">
                {formError}
              </Alert>
            </div>
          ) : null}
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Batal
            </Button>
            <Button type="submit" disabled={update.isPending}>
              {update.isPending ? 'Menyimpan…' : 'Simpan Perubahan'}
            </Button>
          </div>
        </div>
      </Card>
    </form>
  )
}
