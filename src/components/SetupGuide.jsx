const localEnvExample = `VITE_GAS_API_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec`;

export default function SetupGuide() {
  return (
    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
      <div className="mb-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-700">Setup dibutuhkan</p>
        <h2 className="mt-1 text-2xl font-bold text-amber-950">
          Environment variable <code className="rounded bg-amber-100 px-1.5 py-0.5">VITE_GAS_API_URL</code> belum diatur
        </h2>
        <p className="mt-2 text-sm text-amber-900">
          Aplikasi perlu URL Web App Google Apps Script agar bisa membaca dan menyimpan data ke Google Spreadsheet.
        </p>
      </div>

      <ol className="space-y-4 text-sm text-amber-950">
        <li className="rounded-xl bg-white/70 p-4">
          <span className="font-bold">1. Deploy Google Apps Script sebagai Web App.</span>
          <p className="mt-1 text-amber-900">
            Buka Apps Script dari Google Spreadsheet, salin kode <code>gas/Code.gs</code>, lalu deploy dengan akses <strong>Anyone</strong>.
          </p>
        </li>
        <li className="rounded-xl bg-white/70 p-4">
          <span className="font-bold">2. Salin Web app URL.</span>
          <p className="mt-1 text-amber-900">
            URL yang benar biasanya berakhiran <code>/exec</code>, contoh: <code>https://script.google.com/macros/s/DEPLOYMENT_ID/exec</code>.
          </p>
        </li>
        <li className="rounded-xl bg-white/70 p-4">
          <span className="font-bold">3. Buat file .env.local di root project.</span>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-50"><code>{localEnvExample}</code></pre>
        </li>
        <li className="rounded-xl bg-white/70 p-4">
          <span className="font-bold">4. Restart development server.</span>
          <p className="mt-1 text-amber-900">
            Hentikan Vite, jalankan lagi <code>npm run dev</code>, lalu buka ulang halaman aplikasi.
          </p>
        </li>
      </ol>

      <div className="mt-5 rounded-xl border border-amber-300 bg-white/80 p-4 text-sm text-amber-950">
        <p className="font-semibold">Jika deploy ke Vercel</p>
        <p className="mt-1 text-amber-900">
          Tambahkan <code>VITE_GAS_API_URL</code> di <strong>Project Settings → Environment Variables</strong>, lalu lakukan redeploy.
        </p>
      </div>
    </section>
  );
}
