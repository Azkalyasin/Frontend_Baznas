'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/dashboard-layout';
import { penerimaanApi, refApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2, Plus, Edit, Trash2 } from 'lucide-react';
import { PengumpulanForm } from '@/components/pengumpulan-form';

export default function PengumpulanPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [pengumpulanList, setPengumpulanList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    fetchPengumpulan();
  }, [page]);

  const fetchPengumpulan = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await penerimaanApi.list({ page, limit });
      if (response.data) {
        setPengumpulanList(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data Pengumpulan');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;
    
    try {
      await penerimaanApi.delete(id);
      setPengumpulanList(pengumpulanList.filter(p => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus data');
    }
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    setEditingId(null);
    fetchPengumpulan();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-balance">Pengumpulan Dana Zakat</h1>
            <p className="text-muted-foreground mt-1">
              Catat penerimaan dana zakat dari Muzakki
            </p>
          </div>
          <Dialog open={formOpen} onOpenChange={setFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Pengumpulan
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? 'Edit Pengumpulan' : 'Tambah Pengumpulan Baru'}
                </DialogTitle>
              </DialogHeader>
              <PengumpulanForm 
                onSuccess={handleFormSuccess}
                editingId={editingId}
                onCancelEdit={() => setEditingId(null)}
              />
            </DialogContent>
          </Dialog>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Daftar Pengumpulan</CardTitle>
            <CardDescription>
              Total: {pengumpulanList.length} data
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : pengumpulanList.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                Belum ada data Pengumpulan
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Muzakki</TableHead>
                      <TableHead>Nominal</TableHead>
                      <TableHead>Jenis</TableHead>
                      <TableHead>Metode</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pengumpulanList.map((pengumpulan) => (
                      <TableRow key={pengumpulan.id}>
                        <TableCell>{new Date(pengumpulan.tanggal).toLocaleDateString('id-ID')}</TableCell>
                        <TableCell>{pengumpulan.muzakki?.nama || pengumpulan.nama_muzakki || '-'}</TableCell>
                        <TableCell>Rp {(pengumpulan.jumlah || pengumpulan.nominal || 0).toLocaleString('id-ID')}</TableCell>
                        <TableCell>{pengumpulan.jenisZis?.nama || pengumpulan.jenis_zis?.nama || pengumpulan.jenis_zakat || '-'}</TableCell>
                        <TableCell>{pengumpulan.via?.nama || pengumpulan.metode_bayar?.nama || pengumpulan.metode_pembayaran || '-'}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => { setEditingId(pengumpulan.id); setFormOpen(true); }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(pengumpulan.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
