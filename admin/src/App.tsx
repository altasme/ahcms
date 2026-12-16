import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api, setUnauthorizedHandler, type User } from "./api";
import { StoreProvider } from "./store";
import { PickerProvider } from "./media";
import { Shell } from "./Shell";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { WebsitePage } from "./pages/Website";
import { ProgramsPage, ProgramEditor } from "./pages/Programs";
import { ContactPage } from "./pages/Contact";
import { BranchesPage } from "./pages/Branches";
import { MediaPage } from "./pages/MediaPage";
import { HistoryPage } from "./pages/History";
import { TeamPage } from "./pages/Team";
import { AccountPage } from "./pages/Account";
const MailPage = lazy(() => import("./mail/MailPage"));
import { SetPassword } from "./pages/SetPassword";
import { Spinner, Modal } from "./ui";

export function App() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [expired, setExpired] = useState(false);
  const [temp, setTemp] = useState("");
  useEffect(() => {
    setUnauthorizedHandler(() => setExpired(true));
    api.me().then((r) => setUser(r.user ?? null)).catch(() => setUser(null));
  }, []);

  if (user === undefined) return <div className="grid h-full place-items-center bg-mat text-white"><Spinner className="h-8 w-8" /></div>;
  if (!user) return <Login onDone={(u, pw) => { setTemp(pw); setUser(u); }} />;
  if (user.mustChange) return <SetPassword user={user} initialCurrent={temp} onDone={() => { setTemp(""); setUser({ ...user, mustChange: false }); }} onSignOut={async () => { await api.logout().catch(() => {}); setTemp(""); setUser(null); }} />;

  return (
    <StoreProvider>
      <PickerProvider>
        <Shell user={user} onSignOut={async () => { await api.logout().catch(() => {}); setUser(null); }}>
          <Routes>
            <Route index element={<Dashboard user={user} />} />
            <Route path="website" element={<WebsitePage />} />
            <Route path="programs" element={<ProgramsPage />} />
            <Route path="programs/:id" element={<ProgramEditor />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="branches" element={<BranchesPage />} />
            <Route path="mail" element={<Suspense fallback={<div className="grid h-64 place-items-center"><Spinner className="h-7 w-7" /></div>}><MailPage /></Suspense>} />
            <Route path="media" element={<MediaPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="team" element={<TeamPage user={user} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Shell>
        <Modal open={expired} onClose={() => {}} title="Your session expired">
          <p className="mb-4 text-sm text-ink-soft">For your security you were signed out. Your edits are still on this page: sign in again and press Save &amp; publish.</p>
          <Login inline onDone={(u) => { setUser(u); setExpired(false); }} />
        </Modal>
      </PickerProvider>
    </StoreProvider>
  );
}
