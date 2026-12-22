import { hydrateRoot, createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './app/App';
import './styles/base.css';
import './styles/layout.css';
const root = document.getElementById('root')!;
const tree = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
if (root.hasChildNodes() && root.dataset.route === location.pathname.replace(/\/$/, ''))
  hydrateRoot(root, tree);
else createRoot(root).render(tree);
