// AddSoldItem Modal Component
// Records sales transactions for inventory items
// Supports customer-specific member pricing (e.g. Member A vs Member B)
import { useState } from 'react';
import './AddProduct.css';

// Props:
// - onClose: Dismiss modal callback
// - products: Available product list for selection dropdown
// - customers: Available member customer list
// - initialProduct: Pre-selected product when clicked from a table row
// - initialIsMember: Initial boolean whether customer is member
// - onSaveSold: Callback returning the structured sold item payload
function AddSoldItem({
  onClose,
  products = [],
  customers = [],
  initialProduct = null,
  initialIsMember = false,
  onSaveSold,
}) {
  const today = new Date().toISOString().split('T')[0];

  const memberList = customers;

  // Selected product and member identifiers
  const [selectedProductId, setSelectedProductId] = useState(
    initialProduct ? String(initialProduct.id) : (products[0] ? String(products[0].id) : '')
  );
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    memberList[0] ? String(memberList[0].id) : ''
  );
  const [qty, setQty] = useState(1);
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [isMember, setIsMember] = useState(initialIsMember && memberList.length > 0);

  // Resolve active product and member objects
  const currentProduct = products.find(p => String(p.id) === String(selectedProductId)) || initialProduct;
  const currentMember = memberList.find(c => String(c.id) === String(selectedCustomerId));

  // Resolve personalized pricing for current member
  const regularPrice = currentProduct ? currentProduct.harga : 0;
  let unitPrice = regularPrice;
  let priceNote = 'Harga Reguler';

  if (isMember && currentProduct) {
    const customMatch = Array.isArray(currentProduct.memberPrices)
      ? currentProduct.memberPrices.find(mp => String(mp.customerId) === String(selectedCustomerId))
      : null;

    if (customMatch) {
      unitPrice = customMatch.price;
      priceNote = `Harga Khusus ${currentMember ? currentMember.name : 'Member'}`;
    } else {
      unitPrice = regularPrice;
      priceNote = 'Harga reguler (harga member belum diatur)';
    }
  }

  const subtotal = unitPrice * (parseInt(qty, 10) || 0);

  // Validate fields and pass the transaction record to the parent handler
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentProduct) {
      alert('Please select a product first.');
      return;
    }

    if (isMember && !currentMember) {
      alert('Silakan pilih member yang terdaftar terlebih dahulu.');
      return;
    }

    const jumlah = parseInt(qty, 10);
    if (!jumlah || jumlah <= 0) {
      alert('Please enter a valid sold quantity (at least 1).');
      return;
    }

    if (onSaveSold) {
      onSaveSold({
        id: Date.now(),
        productId: currentProduct.id,
        nama: isMember && currentMember
          ? `${currentProduct.nama} (${currentMember.name})`
          : currentProduct.nama,
        harga: unitPrice,
        regularPrice: regularPrice,
        isMember: isMember,
        customerId: isMember && currentMember ? currentMember.id : null,
        customerName: isMember && currentMember ? currentMember.name : null,
        qty: jumlah,
        date: date,
        note: note || (isMember && currentMember ? `Pembeli: ${currentMember.name}` : ''),
        total: subtotal,
      });
    }

    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <h2 className="modal-title">
            {initialProduct ? `Catat Penjualan: ${initialProduct.nama}` : 'Catat Barang Terjual'}
          </h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        {/* Transaction Record Form */}
        <form className="product-form" onSubmit={handleSubmit}>
          {/* Dropdown only visible if opened from global header rather than specific row */}
          {!initialProduct && (
            <div className="form-group">
              <label className="form-label">Pilih Produk</label>
              <select
                className="form-input"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                <option value="" disabled>-- Pilih produk --</option>
                {products.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nama} (Stok: {item.stok}) - Rp {item.harga.toLocaleString('id-ID')}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Member Customer Toggle Button */}
          <div className="form-group">
            <button
              type="button"
              className={`btn-member-status ${isMember ? 'active' : ''}`}
              onClick={() => setIsMember((prev) => !prev)}
              disabled={memberList.length === 0}
              title={memberList.length === 0 ? 'Tambahkan member terlebih dahulu' : undefined}
            >
              {memberList.length === 0
                ? 'Belum ada member terdaftar'
                : `👑 ${isMember ? 'Pelanggan Member Aktif' : 'Pilih Sebagai Pelanggan Member'}`}
            </button>
          </div>

          {/* Member Selection Dropdown with Individual Prices */}
          {isMember && (
            <div className="form-group" style={{ backgroundColor: '#fcfaff', padding: '12px', borderRadius: '8px', border: '1px solid #ecdff4' }}>
              <label className="form-label" style={{ color: '#6a3d82' }}>Pilih Nama Member</label>
              <select
                className="form-input"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                style={{ borderColor: '#d8c7e2', backgroundColor: '#fff', marginTop: '4px' }}
              >
                {memberList.map((cust) => {
                  const customPriceMatch = currentProduct?.memberPrices?.find(
                    p => String(p.customerId) === String(cust.id)
                  );
                  const custPrice = customPriceMatch ? customPriceMatch.price : regularPrice;
                  return (
                    <option key={cust.id} value={cust.id}>
                      {cust.name} — {customPriceMatch ? 'Harga member' : 'Harga reguler'}: Rp {custPrice.toLocaleString('id-ID')}
                    </option>
                  );
                })}
              </select>
              <p style={{ margin: '6px 0 0 0', fontSize: '0.74rem', color: '#7a5a8f' }}>
                Harga yang belum diatur secara khusus akan menggunakan harga reguler.
              </p>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Jumlah Terjual</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="1"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tanggal</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          {/* Real-time Subtotal & Personalized Member Price Preview */}
          {currentProduct && (
            <div style={{ fontSize: '0.84rem', color: '#555', background: '#faf9f7', padding: '12px 14px', borderRadius: '6px', border: '1px solid #eee' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Harga Satuan:</span>
                <div>
                  {isMember ? (
                    <>
                      {unitPrice !== regularPrice && (
                        <span className="strikethrough-price">Rp {regularPrice.toLocaleString('id-ID')}</span>
                      )}
                      <span style={{ color: '#6a3d82', fontWeight: '700' }}>
                        Rp {unitPrice.toLocaleString('id-ID')}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: '#6a3d82', display: 'block', textAlign: 'right' }}>
                        ({priceNote})
                      </span>
                    </>
                  ) : (
                    <span style={{ fontWeight: '600', color: '#222' }}>
                      Rp {regularPrice.toLocaleString('id-ID')} (Reguler)
                    </span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px', borderTop: '1px solid #e8e5e0' }}>
                <strong>Total Pembayaran:</strong>
                <span style={{ color: isMember ? '#6a3d82' : '#2d7d46', fontWeight: '700', fontSize: '0.95rem' }}>
                  Rp {subtotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Catatan Tambahan (Opsional)</label>
            <input
              type="text"
              className="form-input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="cth. Catatan khusus / no nota"
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-save">
              Simpan Penjualan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddSoldItem;
