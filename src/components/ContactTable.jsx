function formatDate(value) {
  if (!value) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function ContactTable({ contacts, isLoading, onEdit, onDelete }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-2 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Data kontak</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">Daftar tersimpan</h2>
        </div>
        <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
          {contacts.length} data
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-6 py-4">Nama</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">No. HP</th>
              <th className="px-6 py-4">Alamat</th>
              <th className="px-6 py-4">Dibuat</th>
              <th className="px-6 py-4">Diupdate</th>
              <th className="px-6 py-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {isLoading && (
              <tr>
                <td colSpan="7" className="px-6 py-10 text-center text-slate-500">
                  Memuat data...
                </td>
              </tr>
            )}

            {!isLoading && contacts.length === 0 && (
              <tr>
                <td colSpan="7" className="px-6 py-10 text-center text-slate-500">
                  Belum ada data. Tambahkan kontak pertama Anda.
                </td>
              </tr>
            )}

            {!isLoading && contacts.map((contact) => (
              <tr key={contact.id} className="align-top hover:bg-slate-50/80">
                <td className="px-6 py-4 font-semibold text-slate-950">{contact.nama}</td>
                <td className="px-6 py-4 text-slate-600">{contact.email}</td>
                <td className="px-6 py-4 text-slate-600">{contact.no_hp}</td>
                <td className="max-w-xs px-6 py-4 text-slate-600">{contact.alamat}</td>
                <td className="px-6 py-4 text-slate-600">{formatDate(contact.created_at)}</td>
                <td className="px-6 py-4 text-slate-600">{formatDate(contact.updated_at)}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(contact)}
                      className="rounded-lg border border-blue-200 px-3 py-2 font-semibold text-blue-700 transition hover:bg-blue-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(contact)}
                      className="rounded-lg border border-red-200 px-3 py-2 font-semibold text-red-700 transition hover:bg-red-50"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
