// AddMemberModal Component
// Simple modal UI for registering a new customer member
import { useState } from 'react';
import { productDao } from '../dao/productDao';
import './AddProduct.css';

function AddMemberModal({ onClose, onMemberAdded }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Handle member registration submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Nama member wajib diisi.');
      return;
    }

    setSubmitting(true);

    try {
      const newMember = await productDao.createCustomer({
        name: name.trim(),
        phone: phone.trim() || null,
      });

      if (onMemberAdded) {
        onMemberAdded(newMember);
      }

      onClose();
    } catch (err) {
      console.error('Error adding member:', err);
      setError(err.message || 'Gagal menyimpan member ke database.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <h2 className="modal-title">Tambah Member Baru</h2>
          <button className="modal-close" onClick={onClose} disabled={submitting}>
            &times;
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div style={{
            backgroundColor: '#fdf0ef',
            color: '#c0392b',
            border: '1px solid #f9d5d2',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '0.82rem',
            marginBottom: '14px',
          }}>
            {error}
          </div>
        )}

        {/* Registration Form */}
        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nama Member / Pelanggan</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="cth. Member C (Rian)"
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nomor Telepon / WhatsApp (Opsional)</label>
            <input
              type="tel"
              className="form-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="cth. 081234567890"
              disabled={submitting}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={onClose}
              disabled={submitting}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn-save"
              style={{ backgroundColor: '#6a3d82' }}
              disabled={submitting}
            >
              {submitting ? 'Menyimpan...' : 'Simpan Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddMemberModal;
