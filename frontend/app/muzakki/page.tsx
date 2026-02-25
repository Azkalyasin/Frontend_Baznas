'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/dashboard-layout';
import { muzakkiApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2, Plus, Search, Edit, Trash2 } from 'lucide-react';
import { MuzakkiForm } from '@/components/muzakki-form';
import { SearchMuzakki } from '@/components/search-muzakki';

export default function MuzakkiPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [muzakkiList, setMuzakkiList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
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
    fetchMuzakki();
  }, [page]);

  const fetchMuzakki = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await muzakkiApi.list(undefined, page, limit);
      if (response.data) {
        setMuzakkiList(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data Muzakki');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;
    
    try {
      await muzakkiApi.delete(id);
      setMuzakkiList(muzakkiList.filter(m => m.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus data');
    }
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    setEditingId(null);
    fetchMuzakki();
  };

  const handleSearchSuccess = () => {
    setSearchOpen(false);
    fetchMuzakki();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-balance">Muzakki</h1>
            <p className="text-muted-foreground mt-1">
              Kelola data pemberi zakat (Muzakki)
            </p>
          </div>
          <div className="flex gap-2">
            <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Search className="mr-2 h-4 w-4" />
                  Cari Muzakki
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Cari Muzakki</DialogTitle>
                  <DialogDescription>
                    Cari berdasarkan NPWZ, NIK, atau Nama
                  </DialogDescription>
                </DialogHeader>
                <SearchMuzakki onSuccess={handleSearchSuccess} />
              </DialogContent>
            </Dialog>

            <Dialog open={formOpen} onOpenChange={setFormOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Tambah Muzakki
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingId ? 'Edit Muzakki' : 'Tambah Muzakki Baru'}
                  </DialogTitle>
                </DialogHeader>
                <MuzakkiForm 
                  onSuccess={handleFormSuccess}
                  editingId={editingId}
                  onCancelEdit={() => setEditingId(null)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Daftar Muzakki</CardTitle>
            <CardDescription>
              Total: {muzakkiList.length} data
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : muzakkiList.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                Belum ada data Muzakki
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>NPWZ</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>NIK</TableHead>
                      <TableHead>No HP</TableHead>
                      <TableHead>Jenis Muzakki</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {muzakkiList.map((muzakki) => (
                      <TableRow key={muzakki.id}>
                        <TableCell className="font-medium">{muzakki.npwz || '-'}</TableCell>
                        <TableCell>{muzakki.nama}</TableCell>
                        <TableCell>{muzakki.nik || '-'}</TableCell>
                        <TableCell>{muzakki.no_hp}</TableCell>
                        <TableCell>{muzakki.jenis_muzakki_id}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingId(muzakki.id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(muzakki.id)}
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
