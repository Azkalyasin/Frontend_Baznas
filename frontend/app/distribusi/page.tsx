'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/dashboard-layout';
import { distribusiApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2, Plus, Edit, Trash2 } from 'lucide-react';
import { DistribusiForm } from '@/components/distribusi-form';

export default function DistribusiPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [distribusiList, setDistribusiList] = useState<any[]>([]);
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
    fetchDistribusi();
  }, [page]);

  const fetchDistribusi = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await distribusiApi.list({ page, limit });
      if (response.data) {
        setDistribusiList(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data Distribusi');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;
    
    try {
      await distribusiApi.delete(id);
      setDistribusiList(distribusiList.filter(d => d.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus data');
    }
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    setEditingId(null);
    fetchDistribusi();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-balance">Distribusi Dana Zakat</h1>
            <p className="text-muted-foreground mt-1">
              Catat penyaluran dana zakat kepada Mustahiq
            </p>
          </div>
          <Dialog open={formOpen} onOpenChange={setFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Distribusi
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? 'Edit Distribusi' : 'Tambah Distribusi Baru'}
                </DialogTitle>
              </DialogHeader>
              <DistribusiForm 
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
            <CardTitle>Daftar Distribusi</CardTitle>
            <CardDescription>
              Total: {distribusiList.length} data
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : distribusiList.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                Belum ada data Distribusi
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Mustahiq</TableHead>
                      <TableHead>Nominal</TableHead>
                      <TableHead>Jenis Zakat</TableHead>
                      <TableHead>Keterangan</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {distribusiList.map((distribusi) => (
                      <TableRow key={distribusi.id}>
                        <TableCell>{new Date(distribusi.tanggal).toLocaleDateString('id-ID')}</TableCell>
                        <TableCell>{distribusi.mustahiq?.nama || distribusi.nama_mustahiq || '-'}</TableCell>
                        <TableCell>Rp {(distribusi.jumlah || distribusi.nominal || 0).toLocaleString('id-ID')}</TableCell>
                        <TableCell>{distribusi.namaProgram?.nama || distribusi.nama_program?.nama || distribusi.jenis_zakat || '-'}</TableCell>
                        <TableCell className="max-w-xs truncate">{distribusi.keterangan || '-'}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => { setEditingId(distribusi.id); setFormOpen(true); }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(distribusi.id)}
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
