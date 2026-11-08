// Product Model (Data Access Layer)
// Manages database operations for Product and CustomerPrice entities using Prisma ORM
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

// Initialize Prisma PostgreSQL adapter
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

// Helper to ensure a default Store exists for storeId foreign key constraint
async function getOrCreateDefaultStore() {
  let store = await prisma.store.findFirst();
  if (!store) {
    store = await prisma.store.create({
      data: {
        name: 'Toko Kita',
        address: 'Jl. Utama No. 1',
      },
    });
  }
  return store;
}

// Retrieve registered members for the default store
async function getCustomersForStore(storeId) {
  return await prisma.customer.findMany({
    where: { storeId: Number(storeId) },
    orderBy: { id: 'asc' },
  });
}

// Retrieve all products from the database, including manually configured member prices
async function getAllProducts() {
  const products = await prisma.product.findMany({
    include: {
      store: true,
      customerPrices: {
        include: {
          customer: true,
        },
      },
    },
    orderBy: {
      id: 'asc',
    },
  });

  // Map to provide both new English schema and backward-compatible fields
  return products.map((item) => {
    // Format customerPrices array: [{ customerId, customerName, price }]
    const memberPrices = (item.customerPrices || []).map((cp) => ({
      id: cp.id,
      customerId: cp.customerId,
      customerName: cp.customer ? cp.customer.name : `Member #${cp.customerId}`,
      price: cp.price,
    }));

    return {
      id: item.id,
      storeId: item.storeId,
      storeName: item.store ? item.store.name : null,
      sku: item.sku,
      name: item.name,
      price: item.price,
      stock: item.stock,
      memberPrices: memberPrices,
      // Backward-compatible aliases:
      nama: item.name,
      harga: item.price,
      stok: item.stock,
      hargaMember: memberPrices.length > 0 ? memberPrices[0].price : item.price,
    };
  });
}

// Retrieve all customer members
async function getAllCustomers() {
  const store = await getOrCreateDefaultStore();
  return await getCustomersForStore(store.id);
}

// Create a new customer member
async function createCustomer(data) {
  const store = await getOrCreateDefaultStore();
  return await prisma.customer.create({
    data: {
      storeId: store.id,
      name: String(data.name).trim(),
      phone: data.phone ? String(data.phone).trim() : null,
    },
  });
}

// Set or update custom price for a specific customer and product
async function setCustomerPrice({ customerId, productId, price }) {
  return await prisma.customerPrice.upsert({
    where: {
      customerId_productId: {
        customerId: Number(customerId),
        productId: Number(productId),
      },
    },
    update: {
      price: Number(price),
    },
    create: {
      customerId: Number(customerId),
      productId: Number(productId),
      price: Number(price),
    },
  });
}

// Remove a custom price so the member uses the regular product price
async function deleteCustomerPrice({ customerId, productId }) {
  return await prisma.customerPrice.deleteMany({
    where: {
      customerId: Number(customerId),
      productId: Number(productId),
    },
  });
}

// Create a new product entry in the database
async function createProduct(data) {
  let storeId = data.storeId;
  if (!storeId) {
    const defaultStore = await getOrCreateDefaultStore();
    storeId = defaultStore.id;
  }

  const sku = data.sku && String(data.sku).trim() !== ''
    ? String(data.sku).trim()
    : `SKU-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const productName = data.name || data.nama;
  const productPrice = data.price !== undefined ? data.price : data.harga;
  const productStock = data.stock !== undefined ? data.stock : (data.stok || 0);

  const newProduct = await prisma.product.create({
    data: {
      storeId: Number(storeId),
      sku: sku,
      name: String(productName).trim(),
      price: Number(productPrice),
      stock: Number(productStock) || 0,
    },
    include: {
      store: true,
      customerPrices: {
        include: {
          customer: true,
        },
      },
    },
  });

  // If memberPrices are provided during creation, upsert them
  if (Array.isArray(data.memberPrices) && data.memberPrices.length > 0) {
    for (const mp of data.memberPrices) {
      if (mp.customerId && mp.price !== undefined && mp.price !== null && mp.price !== '') {
        await setCustomerPrice({
          customerId: mp.customerId,
          productId: newProduct.id,
          price: mp.price,
        });
      }
    }
  }

  const productWithPrices = await prisma.product.findUnique({
    where: { id: newProduct.id },
    include: {
      store: true,
      customerPrices: {
        include: {
          customer: true,
        },
      },
    },
  });
  const memberPrices = (productWithPrices.customerPrices || []).map((cp) => ({
    id: cp.id,
    customerId: cp.customerId,
    customerName: cp.customer ? cp.customer.name : `Member #${cp.customerId}`,
    price: cp.price,
  }));

  return {
    id: productWithPrices.id,
    storeId: productWithPrices.storeId,
    storeName: productWithPrices.store ? productWithPrices.store.name : null,
    sku: productWithPrices.sku,
    name: productWithPrices.name,
    price: productWithPrices.price,
    stock: productWithPrices.stock,
    memberPrices,
    nama: productWithPrices.name,
    harga: productWithPrices.price,
    stok: productWithPrices.stock,
    hargaMember: memberPrices.length > 0 ? memberPrices[0].price : productWithPrices.price,
  };
}

module.exports = {
  prisma,
  getAllProducts,
  getAllCustomers,
  createCustomer,
  setCustomerPrice,
  deleteCustomerPrice,
  createProduct,
  getOrCreateDefaultStore,
};
