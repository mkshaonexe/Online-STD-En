import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Set the website/tab title
if (typeof document !== 'undefined') {
  document.title = 'SDT-En';
}

createRoot(document.getElementById("root")!).render(<App />);
