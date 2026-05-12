import { useEffect, useState } from 'react';

const emptyForm = {
  nama: '',
  email: '',
  no_hp: '',
  alamat: '',
};

export default function ContactForm({ selectedContact, isSubmitting, onCancel, onSubmit }) {
  const [form, setForm] = useState(emptyForm);

  const isEditing = Boolean(selectedContact?.id);

  useEffect(() => {
    if (selectedContact) {
      setForm({
        nama: selectedContact.nama || '',
        email: selectedContact.email || '',
        no_hp: selectedContact.no_hp || '',
        alamat: selectedContact.alamat || '',
      });
      return;
    }

    setForm(emptyForm);
  }, [selectedContact]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit(form);

    if (!isEditing) {
      setForm(emptyForm);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {isEditing ? 'Edit data' : 'Tambah data'}
        </p>
        <h2 className="mt-1 text-2xl font-bold text-slate-950">
          {isEditing ? `Perbarui ${selectedContact.nama}` : 'Form kontak baru'}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Data akan disimpan ke Google Spreadsheet melalui Google Apps Script.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Nama</span>
          <input
            required
            type="text"
            name="nama"
            value={form.nama}
            onChange={handleChange}
            placeholder="Nama lengkap"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Email</span>
          <input
            required
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">No. HP</span>
          <input
            required
            type="tel"
            name="no_hp"
            value={form.no_hp}
            onChange={handleChange}
            placeholder="081234567890"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </label>

        <label className="block md:col-span-2">
          <span className="mb-1 block text-sm font-medium text-slate-700">Alamat</span>
          <textarea
            required
            name="alamat"
            value={form.alamat}
            onChange={handleChange}
            placeholder="Alamat lengkap"
            rows="4"
            className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </label>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {isSubmitting ? 'Menyimpan...' : isEditing ? 'Simpan perubahan' : 'Tambah data'}
        </button>
      </div>
    </form>
  );
}
