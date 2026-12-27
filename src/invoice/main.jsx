import { createRoot } from 'react-dom/client';
import '@fontsource-variable/lexend';
import '../styles.css';
import Invoice from './Invoice.jsx';

createRoot(document.getElementById('root')).render(<Invoice />);
