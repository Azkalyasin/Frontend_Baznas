'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/dashboard-layout';
import { muzakkiApi, refApi } from '@/lib/api';
import { MuzakkiForm } from '@/components/muzakki-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  AlertCircle, Loader2, Plus, Edit, Trash2, Eye, Search, ChevronLeft, ChevronRight
} from 'lucide-react';

export default function MuzakkiPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const [list, setList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Ref data untuk resolusi ID → nama
  const [kecamatanList, setKecamatanList] = useState<any[]>([]);
  const [kelurahanAll, setKelurahanAll] = useState<any[]>([]);
  const [jenisMuzakkiList, setJenisMuzakkiList] = useState<any[]>([]);
  const [jenisUpzList, setJenisUpzList] = useState<any[]>([]);

  const [searchQ, setSearchQ] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  // Helper: cari nama dari list ref berdasarkan ID
  const refName = (lst: any[], id: any): string => {
    if (!id) return '-';
    const found = lst.find((r) => r.id === id || r.id === Number(id));
    return found?.nama ?? String(id);
  };

  useEffect(() => {
    if (!isAuthenticated) router.push('/login');
  }, [isAuthenticated, router]);

  // Load ref data sekali saja
  useEffect(() => {
    const loadRefs = async () => {
      try {
        const [kecRes, kelRes, jmRes, jupzRes] = await Promise.all([
          refApi.list('kecamatan'),
          refApi.list('kelurahan'),
          refApi.list('jenis-muzakki'),
          refApi.list('jenis-upz'),
        ]);
        if (Array.isArray(kecRes.data)) setKecamatanList(kecRes.data);
        if (Array.isArray(kelRes.data)) setKelurahanAll(kelRes.data);
        if (Array.isArray(jmRes.data)) setJenisMuzakkiList(jmRes.data);
        if (Array.isArray(jupzRes.data)) setJenisUpzList(jupzRes.data);
      } catch (e) {
        console.error('Failed to load ref data', e);
      }
    };
    loadRefs();
  }, []);

  useEffect(() => { fetchData(); }, [page, searchQ]);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await muzakkiApi.list({ q: searchQ || undefined, page, limit });
      const resData: any = res.data;
      if (resData) {
        const arr = Array.isArray(resData) ? resData : resData.data ?? [];
        setList(arr);
        setTotal(resData.total ?? arr.length);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data Muzakki');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQ(searchInput);
  };

  const handleDelete = async (id: number, nama: string) => {
    if (!confirm(`Hapus muzakki "${nama}"?`)) return;
    try {
      await muzakkiApi.delete(id);
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus data');
    }
  };

  const handleViewDetail = async (id: number) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const res = await muzakkiApi.get(id);
      if (res.data) setDetailData(res.data);
    } catch {
      setDetailData(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    setEditingId(null);
    fetchData();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Muzakki</h1>
            <p className="text-muted-foreground mt-1">Daftar pembayar zakat (Muzakki)</p>
          </div>
          <Button onClick={() => { setEditingId(null); setFormOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Tambah Muzakki
          </Button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
          <Input
            placeholder="Cari nama / NPWZ / NIK..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <Button type="submit" variant="outline">
            <Search className="h-4 w-4" />
          </Button>
          {searchQ && (
            <Button type="button" variant="ghost" onClick={() => { setSearchInput(''); setSearchQ(''); setPage(1); }}>
              Reset
            </Button>
          )}
        </form>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar Muzakki</CardTitle>
            <CardDescription>
              {searchQ ? `Hasil pencarian "${searchQ}" — ` : ''}
              Total: {total} data
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : list.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                {searchQ ? `Tidak ada hasil untuk "${searchQ}"` : 'Belum ada data Muzakki'}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>NPWZ</TableHead>
                        <TableHead>Nama</TableHead>
                        <TableHead>NIK</TableHead>
                        <TableHead>No. HP</TableHead>
                        <TableHead>Kecamatan</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {list.map((m) => (
                        <TableRow key={m.id}>
                          <TableCell className="font-mono text-xs">{m.npwz || '-'}</TableCell>
                          <TableCell className="font-medium">{m.nama}</TableCell>
                          <TableCell className="font-mono text-xs">{m.nik || '-'}</TableCell>
                          <TableCell>{m.no_hp || '-'}</TableCell>
                          <TableCell>{m.kecamatan?.nama || m.nama_kecamatan || refName(kecamatanList, m.kecamatan_id)}</TableCell>
                          <TableCell className="text-right space-x-1">
                            <Button size="sm" variant="ghost" onClick={() => handleViewDetail(m.id)} title="Detail">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => { setEditingId(m.id); setFormOpen(true); }} title="Edit">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(m.id, m.nama)} title="Hapus">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Halaman {page} dari {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Form Dialog (Tambah / Edit) */}
      <Dialog open={formOpen} onOpenChange={(open) => { setFormOpen(open); if (!open) setEditingId(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Muzakki' : 'Tambah Muzakki Baru'}</DialogTitle>
          </DialogHeader>
          <MuzakkiForm
            onSuccess={handleFormSuccess}
            editingId={editingId}
            onCancelEdit={() => { setFormOpen(false); setEditingId(null); }}
          />
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detail Muzakki</DialogTitle>
          </DialogHeader>
          {detailLoading ? (
            <div className="py-8 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : detailData ? (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <span className="text-muted-foreground">NPWZ</span>
                <span className="font-mono">{detailData.npwz || '-'}</span>
                <span className="text-muted-foreground">Nama</span>
                <span className="font-medium">{detailData.nama}</span>
                <span className="text-muted-foreground">NIK</span>
                <span className="font-mono">{detailData.nik || '-'}</span>
                <span className="text-muted-foreground">No. HP</span>
                <span>{detailData.no_hp || '-'}</span>
                <span className="text-muted-foreground">Jenis Muzakki</span>
                <span>{detailData.JenisMuzakki?.nama || detailData.jenisMuzakki?.nama || detailData.jenis_muzakki?.nama || refName(jenisMuzakkiList, detailData.jenis_muzakki_id)}</span>
                <span className="text-muted-foreground">Jenis UPZ</span>
                <span>{detailData.JenisUpz?.nama || detailData.jenisUpz?.nama || detailData.jenis_upz?.nama || refName(jenisUpzList, detailData.jenis_upz_id)}</span>
                <span className="text-muted-foreground">Kecamatan</span>
                <span>{detailData.Kecamatan?.nama || detailData.kecamatan?.nama || detailData.nama_kecamatan || refName(kecamatanList, detailData.kecamatan_id)}</span>
                <span className="text-muted-foreground">Kelurahan</span>
                <span>{detailData.Kelurahan?.nama || detailData.kelurahan?.nama || detailData.nama_kelurahan || refName(kelurahanAll, detailData.kelurahan_id)}</span>
                <span className="text-muted-foreground">Terdaftar oleh</span>
                <span>{detailData.registrator?.nama || detailData.registrator?.username || (detailData.registered_by ? `User #${detailData.registered_by}` : '-')}</span>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">Data tidak ditemukan</p>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
