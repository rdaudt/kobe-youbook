import { useEffect } from 'react';
import { AddBar } from './components/AddBar';
import { LibraryList } from './components/LibraryList';

function App() {
  useEffect(() => {
    navigator.storage?.persist?.().catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="px-4 pt-3">
        <h1 className="text-lg font-semibold">YouBook</h1>
      </header>
      <AddBar />
      <main>
        <LibraryList />
      </main>
    </div>
  );
}

export default App;
