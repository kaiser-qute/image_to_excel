import React from 'react';

function TablePreview({ headers, rows }) {
  if (!headers?.length && !rows?.length) return null;
  return (
    <div className="card">
      <div className="card-title">테이블 미리보기</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {(headers || []).map((h, i) => <th key={i}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {(rows || []).map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => <td key={j}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TablePreview;
