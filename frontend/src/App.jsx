import { Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import UploadPage from './pages/UploadPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/auth" replace />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/dashboard" element={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard (Em breve)</h1>
        </div>
      } />
      <Route path="/upload" element={<UploadPage />} />
    </Routes>
  );
}

export default App;
