'use client';

import { useState, useEffect } from 'react';
import { penerimaanApi, muzakkiApi, refApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';

interface PengumpulanFormProps {
  onSuccess: () => void;
  editingId: number | null;
  onCancelEdit: () => void;
}

export function PengumpulanForm({ onSuccess, editingId, onCancelEdit }: PengumpulanFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [muzakkiList, setMuzakkiList] = useState<any[]>([]);
  const [loadingMuzakki, setLoadingMuzakki] = useState(false);

  const [formData, setFormData] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    muzakki_id: '',
    nominal: '',
    jenis_zakat: 'zakat',
    metode_pembayaran: 'tunai',
    keterangan: '',
  });

  useEffect(() => {
    loadMuzakki();
    if (editingId) {
      loadEditData();
    }
  }, [editingId]);

  const loadMuzakki = async () => {
    setLoadingMuzakki(true);
    try {
      const res = await muzakkiApi.list({ page: 1, limit: 100 });
      if (res.data) setMuzakkiList(res.data);
    } catch (err) {
      console.error('Failed to load muzakki:', err);
    } finally {
      setLoadingMuzakki(false);
    }
  };

  const loadEditData = async () => {
    if (!editingId) return;
    try {
      const res = await penerimaanApi.get(editingId);
      if (res.data) {
        const item = res.data;
        setFormData({
          tanggal: item.tanggal || new Date().toISOString().split('T')[0],
          muzakki_id: String(item.muzakki_id || ''),
          nominal: String(item.jumlah || item.nominal || ''),
          jenis_zakat: item.jenis_zakat || 'zakat',
          metode_pembayaran: item.metode_pembayaran || 'tunai',
          keterangan: item.keterangan || '',
        });
      }
    } catch (err) {
      setError('Gagal memuat data untuk edit');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!formData.muzakki_id) {
      setError('Pilih Muzakki terlebih dahulu');
      setIsLoading(false);
      return;
    }

    try {
      const submitData = {
        tanggal: formData.tanggal,
        muzakki_id: parseInt(formData.muzakki_id),
        jumlah: parseInt(formData.nominal),
        keterangan: formData.keterangan || undefined,
      };

      if (editingId) {
        await penerimaanApi.update(editingId, submitData);
      } else {
        await penerimaanApi.create(submitData);
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="tanggal">Tanggal *</Label>
          <Input
            id="tanggal"
            type="date"
            required
            value={formData.tanggal}
            onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="muzakki">Muzakki *</Label>
          <Select value={formData.muzakki_id} onValueChange={(v) => setFormData({ ...formData, muzakki_id: v })}>
            <SelectTrigger id="muzakki" disabled={loadingMuzakki}>
              <SelectValue placeholder="Pilih Muzakki" />
            </SelectTrigger>
            <SelectContent>
              {muzakkiList.map((m) => (
                <SelectItem key={m.id} value={m.id.toString()}>
                  {m.nama}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="nominal">Nominal (Rp) *</Label>
          <Input
            id="nominal"
            type="number"
            required
            value={formData.nominal}
            onChange={(e) => setFormData({ ...formData, nominal: e.target.value })}
            placeholder="0"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="jenis_zakat">Jenis Zakat *</Label>
          <Select value={formData.jenis_zakat} onValueChange={(v) => setFormData({ ...formData, jenis_zakat: v })}>
            <SelectTrigger id="jenis_zakat">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="zakat">Zakat</SelectItem>
              <SelectItem value="infaq">Infaq</SelectItem>
              <SelectItem value="sedekah">Sedekah</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="metode">Metode Pembayaran *</Label>
          <Select value={formData.metode_pembayaran} onValueChange={(v) => setFormData({ ...formData, metode_pembayaran: v })}>
            <SelectTrigger id="metode">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tunai">Tunai</SelectItem>
              <SelectItem value="transfer">Transfer</SelectItem>
              <SelectItem value="giro">Giro</SelectItem>
              <SelectItem value="lainnya">Lainnya</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div></div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="keterangan">Keterangan</Label>
          <Textarea
            id="keterangan"
            value={formData.keterangan}
            onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
            placeholder="Masukkan keterangan tambahan"
          />
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancelEdit} disabled={isLoading}>
          Batal
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            editingId ? 'Update' : 'Tambah'
          )}
        </Button>
      </div>
    </form>
  );
}
