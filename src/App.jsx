import { useState } from 'react';
import DocumentPanel from './components/DocumentPanel';
import ChatPanel from './components/ChatPanel';
import './index.css';

function App() {
    const [documentData, setDocumentData] = useState(null);
    const [isProcessed, setIsProcessed] = useState(false);

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
            {/* Left Panel: Document & Controls (40%) */}
            <div style={{ width: '40%', minWidth: '350px', borderRight: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)' }}>
                <DocumentPanel
                    setDocumentData={setDocumentData}
                    setIsProcessed={setIsProcessed}
                    documentData={documentData}
                    isProcessed={isProcessed}
                />
            </div>

            {/* Right Panel: Chat (60%) */}
            <div style={{ flex: 1, backgroundColor: 'var(--bg-color)', position: 'relative' }}>
                <ChatPanel
                    isProcessed={isProcessed}
                    documentData={documentData}
                />
            </div>
        </div>
    );
}

export default App;
