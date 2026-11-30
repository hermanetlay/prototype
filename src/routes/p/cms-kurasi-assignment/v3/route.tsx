import { createFileRoute, Link, Outlet, useRouterState } from '@tanstack/react-router'
import { AppShell } from '@/shared/layout/AppShell'
import { Button } from '@/shared/ui/Button'
import { SimulationBar } from './-components/SimulationBar'

const root = '/p/cms-kurasi-assignment/v3'

export const Route = createFileRoute('/p/cms-kurasi-assignment/v3')({
  component: Layout,
})

function head(path: string) {
  const p = path.replace(/\/+$/, '')
  if (p === `${root}/konfigurasi`)
    return { crumb: 'Penugasan Kurasi / Konfigurasi Kurasi', title: 'Konfigurasi Kurasi', subtitle: 'Kelola nilai bawaan penugasan kurasi per jenjang dan tipe materi.' }
  if (p === `${root}/konfigurasi/baru`)
    return { crumb: 'Penugasan Kurasi / Konfigurasi Kurasi / Tambah', title: 'Tambah konfigurasi', subtitle: undefined }
  if (p.startsWith(`${root}/konfigurasi/`))
    return { crumb: 'Penugasan Kurasi / Konfigurasi Kurasi / Detail', title: 'Detail Konfigurasi Kurasi', subtitle: undefined }
  return {
    crumb: 'Materi / Kelola Materi',
    title: 'Kelola Materi',
    subtitle: 'Pilih materi lalu tugaskan kurasi sekaligus.',
  }
}

function Layout() {
  const path = useRouterState({ select: (s) => s.location.pathname })
  const h = head(path)
  const isList = path.replace(/\/+$/, '') === `${root}/konfigurasi`
  return (
    <AppShell
      product="Ruang Murid CMS"
      nav={[
        { label: 'Kelola Materi', to: root, exact: true },
        { label: 'Konfigurasi Kurasi', to: `${root}/konfigurasi` },
      ]}
      breadcrumb={h.crumb}
      title={h.title}
      subtitle={h.subtitle}
      actions={
        isList ? (
          <Link to="/p/cms-kurasi-assignment/v3/konfigurasi/baru">
            <Button>Tambah konfigurasi</Button>
          </Link>
        ) : undefined
      }
    >
      <Outlet />
      <SimulationBar />
    </AppShell>
  )
}
