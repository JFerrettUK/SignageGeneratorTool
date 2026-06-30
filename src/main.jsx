import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

function renderApp(container) {
  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

const mountNodes = document.querySelectorAll('[data-contacta-signage-generator-root]');

if (mountNodes.length > 0) {
  mountNodes.forEach(renderApp);
} else {
  const rootNode = document.getElementById('root');

  if (rootNode) {
    renderApp(rootNode);
  }
}
