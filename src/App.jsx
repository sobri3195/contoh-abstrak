import { useEffect, useState } from 'react';
import ContactForm from './components/ContactForm.jsx';
import ContactTable from './components/ContactTable.jsx';
import SetupGuide from './components/SetupGuide.jsx';
import { createContact, deleteContact, getContacts, isApiConfigured, updateContact } from './services/api.js';

export default function App() {
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [isLoading, setIsLoading] = useState(isApiConfigured);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  async function loadContacts({ showLoading = true, clearMessage = true } = {}) {
    if (showLoading) {
      setIsLoading(true);
    }

    if (clearMessage) {
      setMessage({ type: '', text: '' });
    }

    try {
      const data = await getContacts();
      setContacts(data);
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
    }
  }

  useEffect(() => {
    async function loadInitialContacts() {
      try {
        const data = await getContacts();
        setContacts(data);
      } catch (error) {
        setMessage({ type: 'error', text: error.message });
      } finally {
        setIsLoading(false);
      }
    }

    if (isApiConfigured) {
      loadInitialContacts();
    }
  }, []);

  async function handleSubmit(formData) {
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      if (selectedContact) {
        await updateContact(selectedContact.id, formData);
        setMessage({ type: 'success', text: 'Data berhasil diperbarui.' });
      } else {
        await createContact(formData);
        setMessage({ type: 'success', text: 'Data berhasil ditambahkan.' });
      }

      setSelectedContact(null);
      await loadContacts();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(contact) {
    const confirmed = window.confirm(`Hapus data ${contact.nama}?`);
    if (!confirmed) return;

    setMessage({ type: '', text: '' });

    try {
      await deleteContact(contact.id);
      setMessage({ type: 'success', text: 'Data berhasil dihapus.' });
      if (selectedContact?.id === contact.id) {
        setSelectedContact(null);
      }
      await loadContacts();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-8 text-white shadow-lg">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-100">React + Vite + GAS</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
            CRUD sederhana dengan Google Spreadsheet sebagai database
          </h1>
          <p className="mt-4 max-w-2xl text-blue-50">
            Frontend ini mengirim semua operasi tambah, lihat, edit, dan hapus ke satu endpoint Google Apps Script menggunakan parameter action.
          </p>
        </header>

        {message.text && (
          <div
            className={`rounded-2xl border p-4 text-sm font-medium ${
              message.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {message.text}
          </div>
        )}

        {!isApiConfigured ? (
          <SetupGuide />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
            <ContactForm
              key={selectedContact?.id || 'new-contact'}
              selectedContact={selectedContact}
              isSubmitting={isSubmitting}
              onCancel={() => setSelectedContact(null)}
              onSubmit={handleSubmit}
            />
            <ContactTable
              contacts={contacts}
              isLoading={isLoading}
              onEdit={setSelectedContact}
              onDelete={handleDelete}
            />
          </div>
        )}
      </div>
    </main>
  );
}
