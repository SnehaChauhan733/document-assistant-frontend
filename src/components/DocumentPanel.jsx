import { useState, useRef } from 'react';
import client from '../api/client';
import { FileText, Loader2, CheckCircle2, UploadCloud } from 'lucide-react';

function DocumentPanel({ setDocumentData, setIsProcessed, documentData, isProcessed }) {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
            setIsProcessed(false);
        }
    };

    const handleProcess = async () => {
        if (!file) return;
        setError(null);
        setLoading(true);

        const formData = new FormData();
        formData.append('file', file);

        try {
            console.log(`Calling API: ${client.defaults.baseURL}/upload`);
            const response = await client.post('/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setDocumentData(response.data);
            setIsProcessed(true);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 404) {
                setError("Backend upload endpoint not found (404)");
            } else {
                setError(err.response?.data?.detail || "Document processing failed");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '24px', overflowY: 'auto' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText fill="none" stroke="var(--primary-color)" /> Document Assistant
            </h1>

            {/* Upload Area */}
            <div
                style={{
                    border: '2px dashed var(--border-color)',
                    borderRadius: 'var(--radius)',
                    padding: '40px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: 'var(--bg-color)',
                    transition: 'all 0.2s',
                    marginBottom: '24px'
                }}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                    accept=".txt,.pdf"
                />
                <UploadCloud size={48} color="var(--text-secondary)" style={{ marginBottom: '16px' }} />
                <p style={{ fontWeight: '500', marginBottom: '4px' }}>
                    {file ? file.name : "Click to upload a document"}
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Supported formats: .txt, .pdf
                </p>
            </div>

            {/* Info & Status */}
            {documentData && isProcessed && (
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: '#dcfce7', color: '#166534', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '500' }}>
                        <CheckCircle2 size={16} /> Processed successfully
                    </div>
                    <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>
                        <strong>Title:</strong> {documentData.filename}
                    </p>
                    <p style={{ fontSize: '0.9rem' }}>
                        <strong>Chunks:</strong> {documentData.chunks}
                    </p>
                </div>
            )}

            {/* Controls */}
            <div style={{ marginTop: 'auto' }}>
                <button
                    onClick={handleProcess}
                    disabled={loading || !file}
                    style={{
                        width: '100%',
                        backgroundColor: 'var(--primary-color)',
                        color: 'white',
                        border: 'none',
                        borderRadius: 'var(--radius)',
                        padding: '12px',
                        fontWeight: '600',
                        opacity: (loading || !file) ? 0.7 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        cursor: (loading || !file) ? 'not-allowed' : 'pointer'
                    }}
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : 'Process Document'}
                </button>
                {error && <p style={{ color: 'var(--error-color)', fontSize: '0.9rem', marginTop: '10px', textAlign: 'center' }}>{error}</p>}
            </div>
        </div>
    );
}

export default DocumentPanel;
