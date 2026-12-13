'use client';

import React from 'react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="vi">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: '#F4EDD8',
          color: '#1C1917',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: '560px',
            width: '100%',
            padding: '28px',
            borderRadius: '12px',
            backgroundColor: '#FAF6EA',
            border: '1px solid #DDD3B8',
          }}
        >
          <p
            style={{
              margin: '0 0 8px',
              fontFamily: 'monospace',
              fontSize: '12px',
              color: '#B42318',
              fontWeight: 600,
            }}
          >
            HỆ THỐNG ĐANG BẢO TRÌ / GIÁN ĐOẠN
          </p>
          <h1 style={{ margin: '0 0 12px', fontSize: '26px', lineHeight: 1.25 }}>
            Không thể hiển thị trang vào lúc này
          </h1>
          <p style={{ margin: '0 0 20px', fontSize: '15px', lineHeight: 1.6, color: '#575148' }}>
            Ứng dụng gặp sự cố kết nối không mong muốn. Bạn hãy bấm thử tải lại bên dưới.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              padding: '10px 18px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: '#C44D2D',
              color: '#FFFDF6',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Thử tải lại
          </button>
        </div>
      </body>
    </html>
  );
}
