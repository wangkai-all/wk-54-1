import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { ProfilePage } from '@/pages/ProfilePage';
import { MatchPage } from '@/pages/MatchPage';
import { BookingPage } from '@/pages/BookingPage';
import { CheckinPage } from '@/pages/CheckinPage';
import { NotesPage } from '@/pages/NotesPage';
import { SafetyPage } from '@/pages/SafetyPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/match" replace />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="match" element={<MatchPage />} />
          <Route path="booking" element={<BookingPage />} />
          <Route path="checkin" element={<CheckinPage />} />
          <Route path="notes" element={<NotesPage />} />
          <Route path="safety" element={<SafetyPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
