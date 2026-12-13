'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { R2ObjectItem } from '@/types/portfolio';
import {
  formatBytes,
  formatCmsSource,
  formatDateTimeVi,
  R2FileInfoModal,
} from './R2FileInfoModal';
import './r2-file-manager.css';

type SortMode = 'newest' | 'name-asc' | 'name-desc';

export function R2FileManagerClient() {
  const [items, setItems] = useState<R2ObjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Bộ lọc & tìm kiếm
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');

  // Trạng thái thao tác từng tệp
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);
  const [modalState, setModalState] = useState<{
    item: R2ObjectItem | null;
    focusFilename: boolean;
  }>({ item: null, focusFilename: false });
  const [deleteTarget, setDeleteTarget] = useState<R2ObjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (debouncedQuery) params.set('q', debouncedQuery);
      if (fromDate) params.set('from', new Date(fromDate).toISOString());
      if (toDate) params.set('to', new Date(toDate).toISOString());
      params.set('sort', sortMode);

      const res = await fetch(`/api/admin/r2-files?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as {
        items?: R2ObjectItem[];
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || 'Không thể tải danh sách tệp từ Cloudflare R2.');
        setItems([]);
        return;
      }

      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setError('Không thể kết nối API Quản lý Tệp R2.');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, fromDate, toDate, sortMode]);

  useEffect(() => {
    void fetchFiles();
  }, [fetchFiles]);

  useEffect(() => {
    if (!openMenuKey) return;
    function handleWindowClick() {
      setOpenMenuKey(null);
    }
    window.addEventListener('click', handleWindowClick);
    return () => window.removeEventListener('click', handleWindowClick);
  }, [openMenuKey]);

  function handleResetFilters() {
    setSearchInput('');
    setDebouncedQuery('');
    setFromDate('');
    setToDate('');
    setSortMode('newest');
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/r2-files', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: deleteTarget.key }),
      });
      const data = (await res.json()) as { deletedKey?: string; error?: string };

      if (!res.ok) {
        setError(data.error || 'Xóa tệp khỏi Cloudflare R2 thất bại.');
        return;
      }

      const removedName = deleteTarget.filename;
      setDeleteTarget(null);
      showToast(`Đã xóa tệp "${removedName}" khỏi Cloudflare R2 và MongoDB.`);
      await fetchFiles();
    } catch {
      setError('Lỗi kết nối máy chủ khi xóa tệp.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="r2-manager">
      <div className="r2-header">
        <div>
          <h1 className="r2-title">Quản lý Tệp Cloudflare R2</h1>
          <p className="r2-subtitle">
            Liệt kê, tìm kiếm, xem/đổi tên an toàn và quản lý mô tả tiếng Việt đồng bộ với MongoDB Atlas.
          </p>
        </div>
        <div className="r2-header-actions">
          <button
            type="button"
            className="r2-btn"
            onClick={() => void fetchFiles()}
            disabled={loading}
          >
            {loading ? 'Đang tải...' : 'Làm mới danh sách'}
          </button>
        </div>
      </div>

      <div className="r2-toolbar">
        <div className="r2-field">
          <label htmlFor="r2-search" className="r2-label">
            Tìm kiếm theo tên hoặc mô tả
          </label>
          <input
            id="r2-search"
            type="search"
            className="r2-input"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Nhập tên tệp, khóa R2 hoặc mô tả..."
          />
        </div>

        <div className="r2-field">
          <label htmlFor="r2-from-date" className="r2-label">
            Từ ngày / giờ upload
          </label>
          <input
            id="r2-from-date"
            type="datetime-local"
            className="r2-input"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>

        <div className="r2-field">
          <label htmlFor="r2-to-date" className="r2-label">
            Đến ngày / giờ upload
          </label>
          <input
            id="r2-to-date"
            type="datetime-local"
            className="r2-input"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>

        <div className="r2-field">
          <label htmlFor="r2-sort" className="r2-label">
            Sắp xếp
          </label>
          <select
            id="r2-sort"
            className="r2-select"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
          >
            <option value="newest">Mới nhất trước</option>
            <option value="name-asc">Tên A → Z</option>
            <option value="name-desc">Tên Z → A</option>
          </select>
        </div>

        <button
          type="button"
          className="r2-btn"
          onClick={handleResetFilters}
          disabled={!searchInput && !fromDate && !toDate && sortMode === 'newest'}
        >
          Xóa lọc
        </button>
      </div>

      {error && <div className="r2-banner r2-banner--error">{error}</div>}

      <div className="r2-summary-bar">
        <span>
          {loading
            ? 'Đang đồng bộ danh sách tệp trên Cloudflare R2...'
            : `Hiển thị ${items.length} tệp trên R2 Bucket`}
        </span>
      </div>

      <div className="r2-list">
        {loading ? (
          <>
            <div className="r2-skeleton" />
            <div className="r2-skeleton" />
            <div className="r2-skeleton" />
          </>
        ) : items.length === 0 ? (
          <div className="r2-empty">
            Không tìm thấy tệp nào trên Cloudflare R2 phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          items.map((item) => {
            const isMenuOpen = openMenuKey === item.key;
            return (
              <div key={item.key} className="r2-row">
                <div className="r2-row-main">
                  <div className="r2-row-title-line">
                    <a
                      href={item.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="r2-file-link"
                      title="Mở liên kết công khai R2 trong tab mới"
                    >
                      {item.filename} ↗
                    </a>
                    <span className="r2-badge">{formatCmsSource(item.cmsSource)}</span>
                  </div>

                  <div className="r2-row-meta">
                    <span>Key: {item.key}</span>
                    <span>Dung lượng: {formatBytes(item.size)}</span>
                    <span>Tải lên: {formatDateTimeVi(item.lastModified)}</span>
                  </div>

                  {item.description && (
                    <p className="r2-row-desc">Mô tả: {item.description}</p>
                  )}
                </div>

                {/* Desktop Actions (>= 768px) */}
                <div className="r2-actions-desktop">
                  <button
                    type="button"
                    className="r2-btn"
                    onClick={() =>
                      setModalState({ item, focusFilename: false })
                    }
                  >
                    Xem thông tin
                  </button>
                  <button
                    type="button"
                    className="r2-btn"
                    onClick={() =>
                      setModalState({ item, focusFilename: true })
                    }
                  >
                    Đổi tên
                  </button>
                  <button
                    type="button"
                    className="r2-btn r2-btn--danger"
                    onClick={() => setDeleteTarget(item)}
                  >
                    Xóa
                  </button>
                </div>

                {/* Mobile Actions Menu (< 768px) */}
                <div
                  className="r2-actions-mobile"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="r2-btn"
                    aria-label={`Tùy chọn cho ${item.filename}`}
                    aria-expanded={isMenuOpen}
                    onClick={() =>
                      setOpenMenuKey((prev) => (prev === item.key ? null : item.key))
                    }
                  >
                    ⋯
                  </button>

                  {isMenuOpen && (
                    <div className="r2-mobile-menu" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        className="r2-mobile-menu-item"
                        onClick={() => {
                          setOpenMenuKey(null);
                          setModalState({ item, focusFilename: false });
                        }}
                      >
                        Xem thông tin
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="r2-mobile-menu-item"
                        onClick={() => {
                          setOpenMenuKey(null);
                          setModalState({ item, focusFilename: true });
                        }}
                      >
                        Đổi tên tệp
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="r2-mobile-menu-item r2-mobile-menu-item--danger"
                        onClick={() => {
                          setOpenMenuKey(null);
                          setDeleteTarget(item);
                        }}
                      >
                        Xóa tệp khỏi R2
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Xem & Chỉnh sửa Thông tin / Đổi tên */}
      <R2FileInfoModal
        item={modalState.item}
        focusFilename={modalState.focusFilename}
        onClose={() => setModalState({ item: null, focusFilename: false })}
        onSaved={(updated, renamed) => {
          setModalState({ item: null, focusFilename: false });
          showToast(
            renamed
              ? `Đã đổi tên thành "${updated.filename}" và giữ nguyên mô tả trên MongoDB.`
              : `Đã cập nhật thông tin tệp "${updated.filename}".`,
          );
          void fetchFiles();
        }}
      />

      {/* Hộp thoại Xác nhận Xóa vĩnh viễn khỏi R2 */}
      {deleteTarget && (
        <div
          className="r2-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="r2-delete-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) setDeleteTarget(null);
          }}
        >
          <div className="r2-modal">
            <div className="r2-modal-header">
              <h2 id="r2-delete-title" className="r2-modal-title">
                Xác nhận xóa tệp khỏi Cloudflare R2
              </h2>
              <button
                type="button"
                className="r2-btn"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>
            <div className="r2-modal-body">
              <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.55 }}>
                Bạn có chắc chắn muốn xóa vĩnh viễn tệp{' '}
                <strong>{deleteTarget.filename}</strong> (<code>{deleteTarget.key}</code>)
                khỏi Cloudflare R2 Bucket không? Bản ghi mô tả trong{' '}
                <code>r2-file-meta</code> và liên kết tệp CMS tương ứng (nếu có) cũng sẽ
                được dọn sạch để tránh bản ghi mồ côi.
              </p>
            </div>
            <div className="r2-modal-footer">
              <button
                type="button"
                className="r2-btn"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Hủy
              </button>
              <button
                type="button"
                className="r2-btn r2-btn--danger-solid"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
              >
                {deleting ? 'Đang xóa khỏi R2...' : 'Xóa vĩnh viễn'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="r2-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
