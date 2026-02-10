import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import ImageUploader from './components/ImageUploader';
import TablePreview from './components/TablePreview';
import { extractTableFromImage } from './services/geminiService';
import './App.css';

function App() {
  const [image, setImage] = useState(null);
  const [table, setTable] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleConvert = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const data = await extractTableFromImage(image);
      setTable(data);
    } catch (e) {
      alert(e.message || '변환 실패');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!table) return;
    const wsData = [table.headers || [], ...(table.rows || [])];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'table.xlsx';
    a.rel = 'noopener';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="page">
      <div className="topbar">
        <div className="brand">
          <div className="brand-badge">📊</div>
          <div>
            <div className="brand-title">Image → Excel</div>
            <div className="brand-sub">표 이미지에서 엑셀 파일 생성</div>
          </div>
        </div>
      </div>

      <main className="container">
        <ImageUploader image={image} onChange={setImage} />

        <button className="primary-btn wide" onClick={handleConvert} disabled={!image || loading}>
          {loading ? '변환 중...' : '엑셀로 변환'}
        </button>

        {table && (
          <>
            <TablePreview headers={table.headers} rows={table.rows} />
            <button className="ghost-btn wide" onClick={handleDownload}>엑셀 다운로드</button>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
