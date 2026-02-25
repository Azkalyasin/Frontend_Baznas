'use client';

import { useState, useEffect } from 'react';
import { muzakkiApi, refApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';

interface MuzakkiFormProps {
  onSuccess: () => void;
  editingId: number | null;
  onCancelEdit: () => void;
}

export function MuzakkiForm({ onSuccess, editingId, onCancelEdit }: MuzakkiFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kecamatan, setKecamatan] = useState<any[]>([]);
  const [kelurahan, setKelurahan] = useState<any[]>([]);
  const [loadingRefs, setLoadingRefs] = useState(false);

  const [formData, setFormData] = useState({
    npwz: '',
    nama: '',
    nik: '',
    no_hp: '',
    jenis_muzakki_id: '1',
    jenis_upz_id: '1',
    kecamatan_id: '',
    kelurahan_id: '',
    registered_by: '1',
  });

  useEffect(() => {
    loadReferences();
    if (editingId) {
      loadEditData();
    }
  }, [editingId]);

  const loadReferences = async () => {
    setLoadingRefs(true);
    try {
      const kecRes = await refApi.getKecamatan();
      if (kecRes.data) setKecamatan(kecRes.data);
    } catch (err) {
      console.error('Failed to load references:', err);
    } finally {
      setLoadingRefs(false);
    }
  };

  const loadEditData = async () => {
    if (!editingId) return;
    try {
      const res = await muzakkiApi.get(editingId);
      if (res.data) {
        setFormData({
          npwz: res.data.npwz || '',
          nama: res.data.nama || '',
          nik: res.data.nik || '',
          no_hp: res.data.no_hp || '',
          jenis_muzakki_id: res.data.jenis_muzakki_id || '1',
          jenis_upz_id: res.data.jenis_upz_id || '1',
          kecamatan_id: res.data.kecamatan_id || '',
          kelurahan_id: res.data.kelurahan_id || '',
          registered_by: res.data.registered_by || '1',
        });
      }
    } catch (err) {
      setError('Gagal memuat data untuk edit');
    }
  };

  const handleKecamatanChange = async (value: string) => {
    setFormData({ ...formData, kecamatan_id: value, kelurahan_id: '' });
    try {
      const res = await refApi.getKelurahan(parseInt(value));
      if (res.data) setKelurahan(res.data);
    } catch (err) {
      console.error('Failed to load kelurahan:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (editingId) {
        await muzakkiApi.update(editingId, formData);
      } else {
        await muzakkiApi.create(formData);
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
          <Label htmlFor="npwz">NPWZ</Label>
          <Input
            id="npwz"
            value={formData.npwz}
            onChange={(e) => setFormData({ ...formData, npwz: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nama">Nama *</Label>
          <Input
            id="nama"
            required
            value={formData.nama}
            onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nik">NIK</Label>
          <Input
            id="nik"
            value={formData.nik}
            onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="no_hp">No HP *</Label>
          <Input
            id="no_hp"
            required
            value={formData.no_hp}
            onChange={(e) => setFormData({ ...formData, no_hp: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="jenis_muzakki">Jenis Muzakki</Label>
          <Select value={formData.jenis_muzakki_id} onValueChange={(v) => setFormData({ ...formData, jenis_muzakki_id: v })}>
            <SelectTrigger id="jenis_muzakki">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Perorangan</SelectItem>
              <SelectItem value="2">Badan Hukum</SelectItem>
              <SelectItem value="3">Usaha</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="jenis_upz">Jenis UPZ</Label>
          <Select value={formData.jenis_upz_id} onValueChange={(v) => setFormData({ ...formData, jenis_upz_id: v })}>
            <SelectTrigger id="jenis_upz">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Tempat Kerja</SelectItem>
              <SelectItem value="2">Rumah Ibadah</SelectItem>
              <SelectItem value="3">Lainnya</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="kecamatan">Kecamatan *</Label>
          <Select value={formData.kecamatan_id} onValueChange={handleKecamatanChange}>
            <SelectTrigger id="kecamatan" disabled={loadingRefs}>
              <SelectValue placeholder="Pilih Kecamatan" />
            </SelectTrigger>
            <SelectContent>
              {kecamatan.map((k) => (
                <SelectItem key={k.id} value={k.id.toString()}>
                  {k.nama}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="kelurahan">Kelurahan *</Label>
          <Select value={formData.kelurahan_id} onValueChange={(v) => setFormData({ ...formData, kelurahan_id: v })}>
            <SelectTrigger id="kelurahan" disabled={!formData.kecamatan_id}>
              <SelectValue placeholder="Pilih Kelurahan" />
            </SelectTrigger>
            <SelectContent>
              {kelurahan.map((k) => (
                <SelectItem key={k.id} value={k.id.toString()}>
                  {k.nama}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
