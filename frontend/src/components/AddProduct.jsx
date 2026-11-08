// AddProduct Modal Component
// Displays a modal form allowing users to register a new product
// Delegates data persistence to productDao and updates the parent state
import { useState } from 'react';
import { productDao } from '../dao/productDao';
import './AddProduct.css';

// Props:
// - onClose: Callback to close the modal
// - onProductAdded: Callback invoked with the newly created product
function AddProduct({ onClose, onProductAdded, customers = [] }) {
  // Local form state
  const [nama, setNama] = useState('');
  const [harga, setHarga] = useState('');
  const [stok, setStok] = useState('');
  const [memberPrices, setMemberPrices] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Handle form submission, validate client fields, and POST to backend API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validations
    if (!nama.trim()) {
      setError('Product name is required.');
      return;
    }

    if (harga === '' || !Number.isFinite(Number(harga)) || Number(harga) < 0) {
      setError('Price must be a valid number greater than or equal to 0.');
      return;
    }

    setSubmitting(true);

    try {
      // Delegate API persistence to Product DAO
      const newProduct = await productDao.create({
        nama: nama.trim(),
        harga: Number(harga),
        stok: stok !== '' ? Number(stok) : 0,
        memberPrices: customers
          .filter((customer) => memberPrices[customer.id] !== undefined && memberPrices[customer.id] !== '')
          .map((customer) => ({
            customerId: customer.id,
            price: Number(memberPrices[customer.id]),
          })),
      });

      // Notify parent to append product without a full page refresh
      if (onProductAdded) {
        onProductAdded(newProduct);
      }

      onClose();
    } catch (err) {
      console.error('Error adding product:', err);
      setError(err.message || 'An error occurred while communicating with the server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <h2 className="modal-title">Tambah Produk Baru</h2>
          <button className="modal-close" onClick={onClose} disabled={submitting}>
            &times;
          </button>
        </div>

        {/* Error Notification */}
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

        {/* Product Creation Form */}
        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nama Produk</label>
            <input
              type="text"
              className="form-input"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="cth. Indomie Goreng"
              disabled={submitting}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Harga (Rp)</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
                placeholder="0"
                disabled={submitting}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Stok Awal</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={stok}
                onChange={(e) => setStok(e.target.value)}
                placeholder="0"
                disabled={submitting}
              />
            </div>
          </div>

          {customers.length > 0 && (
            <section className="member-price-form">
              <div>
                <h3 className="member-price-heading">Harga Member (Opsional)</h3>
                <p className="member-price-help">
                  Kosongkan jika member menggunakan harga reguler.
                </p>
              </div>
              <div className="member-price-list">
                {customers.map((customer) => (
                  <label className="member-price-row" key={customer.id}>
                    <span>{customer.name}</span>
                    <div className="member-price-input">
                      <span>Rp</span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        className="form-input"
                        value={memberPrices[customer.id] ?? ''}
                        onChange={(e) => setMemberPrices((current) => ({
                          ...current,
                          [customer.id]: e.target.value,
                        }))}
                        placeholder="Harga reguler"
                        disabled={submitting}
                      />
                    </div>
                  </label>
                ))}
              </div>
            </section>
          )}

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
              disabled={submitting}
            >
              {submitting ? 'Menyimpan...' : 'Simpan Produk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
