import type { PrototypeMeta } from '@/shared/lib/registry'

export const meta: PrototypeMeta = {
  title: 'Penugasan Kurasi dan Konfigurasi Kurasi',
  summary:
    'Admin Super mengelola Konfigurasi Kurasi (buat dan ubah nilai) dan memilihnya di dialog penugasan kurasi massal. Konfigurasi tidak tersimpan di materi.',
  status: 'draft',
  updated: '2026-12-09',
  owners: [],
  changes:
    'Program diganti Konfigurasi Kurasi. Konfigurasi tidak lagi tersimpan di materi: pilihan selalu kosong saat dialog dibuka. Tidak ada konfigurasi lama (Lengkapi dihapus). Kolom Program di daftar materi dihapus. Daftar kelompok instrumen mengembalikan semua kelompok; pemilih hanya meminta kelompok aktif, diurutkan menurut nama, dan menonaktifkan yang belum siap ("Belum siap").',
}
