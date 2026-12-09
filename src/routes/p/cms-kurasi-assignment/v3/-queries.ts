import { infiniteQueryOptions, keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Institusi, Jenjang, Kelompok, Materi, KonfigurasiKurasi, ProsesBisnis, Review, Tipe, Jenis } from './-data/seed'
import type { Alasan } from './-logic/labels'
import { getSim } from './-logic/simulation'

const base = '/api/cms-kurasi-assignment/v3'
const key = ['cms-kurasi-assignment', 'v3'] as const

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

async function json<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string }
    throw new ApiError(res.status, body.message ?? res.statusText)
  }
  return res.json() as Promise<T>
}

const qs = (o: Record<string, string | undefined>) => {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(o)) if (v) p.set(k, v)
  const s = p.toString()
  return s ? `?${s}` : ''
}

export type MateriRow = Materi
export const materiListQuery = (p: { tab: 'semua' | 'perlu'; q: string }) =>
  queryOptions({
    queryKey: [...key, 'materi', p],
    queryFn: () =>
      json<{ data: MateriRow[]; total: number }>(
        `${base}/materi${qs({ tab: p.tab, q: p.q, limit: '50', offset: '0' })}`,
      ),
  })

export const jenjangQuery = queryOptions({
  queryKey: [...key, 'jenjang'],
  queryFn: () => json<{ data: Jenjang[] }>(`${base}/jenjang`),
  staleTime: Infinity,
})

/** Real API caps `limit` at 50; the pickers search by `nama` instead of loading everything. */
export const INSTITUSI_PAGE = 10
type InstitusiPage = { data: Institusi[]; meta: { limit: number; offset: number; total: number } }

/** Whole-list lookup (id -> name). One page of 50, the API maximum. */
export const institusiQuery = (nama: string) =>
  queryOptions({
    queryKey: [...key, 'institusi', nama],
    queryFn: () => json<InstitusiPage>(`${base}/institusi${qs({ nama, limit: '50', offset: '0' })}`),
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  })

/** Picker: searches by `nama` and loads INSTITUSI_PAGE rows at a time ("Muat lainnya"). */
export const institusiPagedQuery = (nama: string) =>
  infiniteQueryOptions({
    queryKey: [...key, 'institusi-paged', nama],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      json<InstitusiPage>(
        `${base}/institusi${qs({ nama, limit: String(INSTITUSI_PAGE), offset: String(pageParam) })}`,
      ),
    getNextPageParam: (last) => {
      const next = last.meta.offset + last.data.length
      return next < last.meta.total ? next : undefined
    },
    staleTime: Infinity,
  })

export const kelompokQuery = (p: {
  jenis?: Jenis
  jenjang_id?: string
  tipe_materi?: Tipe
  status?: 'active' | 'inactive'
}) =>
  queryOptions({
    queryKey: [...key, 'kelompok', p],
    queryFn: () => json<{ data: Kelompok[] }>(`${base}/kelompok-instrumen${qs(p)}`),
    staleTime: Infinity,
  })

export const KONFIGURASI_LIMIT = 20

export const konfigurasiQuery = (p: { jenjang_id: string; tipe: Tipe; q: string }) =>
  queryOptions({
    queryKey: [...key, 'konfigurasi', p],
    queryFn: () =>
      json<{ data: KonfigurasiKurasi[]; total: number }>(
        `${base}/konfigurasi${qs({ ...p, limit: String(KONFIGURASI_LIMIT) })}`,
      ),
    placeholderData: (prev) => prev,
  })

export type Impact = {
  jumlah_materi: number
  terkunci: { materi_id: string; alasan: Alasan; status?: string }[]
  akan_direset: number
  pekerjaan_hilang: {
    kurator_sudah_ditugaskan: number
    kurasi_diperiksa: number
    kurasi_lolos_atau_ditolak: number
  }
}

/** Derived by the FE: the API has no `dapat_diubah` field. */
export const dapatDiubah = (d: Pick<Impact, 'jumlah_materi' | 'terkunci'>) => d.jumlah_materi - d.terkunci.length

export const impactQuery = (ids: string[], simulateError: boolean) =>
  queryOptions({
    queryKey: [...key, 'dampak', [...ids].sort().join(','), simulateError],
    queryFn: async () =>
      (
        await json<{ data: Impact }>(`${base}/penugasan-kurasi/dampak${qs({ materi_ids: ids.join(',') })}`, {
          headers: simulateError ? { 'x-simulate': 'e2-error' } : undefined,
        })
      ).data,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  })

export type AssignBody = {
  materi_ids: string[]
  konfigurasi_kurasi_id: string | null
  institusi_satker_id: string
  institusi_puskur_id: string
  institusi_kurator_media_id: string
  institusi_kurator_substansi_id: string
  kelompok_instrumen_media_id: string
  kelompok_instrumen_substansi_id: string
  /** Prototype extension: one pair per tipe for a mixed-tipe selection. */
  kelompok_per_tipe?: Record<string, { media: string; substansi: string }>
  proses_bisnis: ProsesBisnis
  review: Review
}

export type AssignResult = {
  materi_id: string
  hasil: 'ok' | 'terkunci' | 'gagal'
  berubah?: boolean
  status_baru?: string
  direset?: boolean
  alasan?: Alasan
  status?: string
}

export function useAssign() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: AssignBody) => {
      const sim = getSim()
      const headers: Record<string, string> = {}
      if (sim.e1Forbidden) headers['x-simulate'] = 'e1-403'
      else if (sim.e1BadRequest) headers['x-simulate'] = 'e1-400'
      const r = await json<{ data: AssignResult[] }>(`${base}/penugasan-kurasi`, {
        method: 'POST',
        body: JSON.stringify(body),
        headers,
      })
      return r.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...key, 'materi'] })
    },
  })
}

// ---- Konfigurasi Kurasi (E3 to E6) ----

export type KonfigurasiDetail = KonfigurasiKurasi

export type KonfigurasiFilters = {
  jenjang_id?: string
  tipe?: Tipe
  q?: string
  limit: number
  page: number
}

export const konfigurasiListQuery = (f: KonfigurasiFilters) =>
  queryOptions({
    queryKey: [...key, 'konfigurasi', 'list', f],
    queryFn: () =>
      json<{ data: KonfigurasiKurasi[]; total: number }>(
        `${base}/konfigurasi${qs({
          jenjang_id: f.jenjang_id,
          tipe: f.tipe,
          q: f.q,
          limit: String(f.limit),
          offset: String((f.page - 1) * f.limit),
        })}`,
        { headers: getSim().konfigurasiListError ? { 'x-simulate': 'konfigurasi-list-500' } : undefined },
      ),
    placeholderData: keepPreviousData,
    retry: false,
  })

export const konfigurasiDetailQuery = (id: string) =>
  queryOptions({
    queryKey: [...key, 'konfigurasi', 'detail', id],
    queryFn: async () => (await json<{ data: KonfigurasiDetail }>(`${base}/konfigurasi/${id}`)).data,
    retry: false,
  })

export type KonfigurasiValuesBody = {
  institusi_satker_id: string
  institusi_puskur_id: string
  institusi_kurator_media_id: string
  institusi_kurator_substansi_id: string
  kelompok_instrumen_media_id: string
  kelompok_instrumen_substansi_id: string
  proses_bisnis: ProsesBisnis | ''
  review: Review | ''
}

export function useCreateKonfigurasi() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: KonfigurasiValuesBody & { nama: string; jenjang_id: string; tipe_materi: string }) =>
      (
        await json<{ data: KonfigurasiKurasi }>(`${base}/konfigurasi`, {
          method: 'POST',
          body: JSON.stringify(body),
          headers: getSim().konfigurasi409 ? { 'x-simulate': 'konfigurasi-409' } : undefined,
        })
      ).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [...key, 'konfigurasi'] }),
  })
}

export function useUpdateKonfigurasi(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: KonfigurasiValuesBody) =>
      (await json<{ data: KonfigurasiDetail }>(`${base}/konfigurasi/${id}`, { method: 'PATCH', body: JSON.stringify(body) })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [...key, 'konfigurasi'] }),
  })
}
