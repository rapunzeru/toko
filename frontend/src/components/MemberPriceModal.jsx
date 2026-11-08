import { useState } from 'react';
import { productDao } from '../dao/productDao';
import './AddProduct.css';

function MemberPriceModal({ product, customers = [], onClose, onPricesSaved }) {
  const [prices, setPrices] = useState(() => Object.fromEntries(
    customers.map((customer) => {
      const currentPrice = product.memberPrices?.find(
        (memberPrice) => String(memberPrice.customerId) === String(customer.id)
      );
      return [customer.id, currentPrice ? String(currentPrice.price) : ''];
    })
  ));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    for (const customer of customers) {
      const price = prices[customer.id];
      if (price !== '' && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
        setError(`Harga untuk ${customer.name} harus berupa angka nol atau lebih.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const savedPrices = await Promise.all(customers.map(async (customer) => {
        const price = prices[customer.id];
        const currentPrice = product.memberPrices?.find(
          (memberPrice) => String(memberPrice.customerId) === String(customer.id)
        );

        if (price === '') {
          if (currentPrice) {
            await productDao.deleteCustomerPrice(customer.id, product.id);
          }
          return null;
        }

        const savedPrice = await productDao.setCustomerPrice(
          customer.id,
          product.id,
          Number(price)
        );
        return {
          ...savedPrice,
          customerId: customer.id,
          customerName: customer.name,
          price: Number(price),
        };
      }));

      onPricesSaved({
        ...product,
        memberPrices: savedPrices.filter(Boolean),
      });
      onClose();
    } catch (submitError) {
      console.error('Error saving member prices:', submitError);
      setError(submitError.message || 'Gagal menyimpan harga member.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Atur Harga Member</h2>
          <button className="modal-close" onClick={onClose} disabled={submitting}>
            &times;
          </button>
        </div>

        <p className="member-price-product">{product.nama}</p>
        <p className="member-price-help">
          Harga reguler: Rp {product.harga.toLocaleString('id-ID')}. Kosongkan harga member
          untuk memakai harga reguler.
        </p>

        {error && <div className="member-price-error">{error}</div>}

        {customers.length === 0 ? (
          <p className="member-price-help">Belum ada member terdaftar untuk diatur.</p>
        ) : (
          <form className="product-form" onSubmit={handleSubmit}>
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
                      value={prices[customer.id] ?? ''}
                      onChange={(event) => setPrices((current) => ({
                        ...current,
                        [customer.id]: event.target.value,
                      }))}
                      placeholder="Harga reguler"
                      disabled={submitting}
                    />
                  </div>
                </label>
              ))}
            </div>
            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={onClose} disabled={submitting}>
                Batal
              </button>
              <button type="submit" className="btn-save" disabled={submitting}>
                {submitting ? 'Menyimpan...' : 'Simpan Harga'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default MemberPriceModal;
