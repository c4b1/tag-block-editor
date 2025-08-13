import React from 'react';
import SlateEditor from './components/SlateEditor';

function App(): JSX.Element {
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '20px' }}>Slate.js React Sample</h1>
      <SlateEditor />
    </div>
  );
}

export default App;