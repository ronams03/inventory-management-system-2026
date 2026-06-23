import { db } from "../src/lib/db";

async function main() {
  // Clean
  await db.order.deleteMany();
  await db.product.deleteMany();
  await db.category.deleteMany();
  await db.supplier.deleteMany();
  await db.warehouse.deleteMany();

  // Categories
  const categories = await db.$transaction(
    [
      { name: "Electronics", description: "Phones, laptops, accessories", color: "#3b82f6" },
      { name: "Apparel", description: "Clothing and wearables", color: "#06b6d4" },
      { name: "Home & Kitchen", description: "Household and kitchen items", color: "#8b5cf6" },
      { name: "Office Supplies", description: "Stationery and office gear", color: "#14b8a6" },
      { name: "Tools", description: "Hardware and tools", color: "#6366f1" },
    ].map((c) => db.category.create({ data: c }))
  );

  // Suppliers
  const suppliers = await db.$transaction(
    [
      { name: "TechNova Distributors", email: "sales@technova.io", phone: "+1 415 555 0123", address: "200 Innovation Dr, San Jose, CA" },
      { name: "Apex Apparel Co.", email: "contact@apexapparel.com", phone: "+1 212 555 0148", address: "55 Garment St, New York, NY" },
      { name: "Nordic Home Goods", email: "orders@nordichome.se", phone: "+46 8 555 0199", address: "Storgatan 12, Stockholm" },
      { name: "GreenLine Office", email: "hello@greenline.co", phone: "+1 305 555 0177", address: "910 Commerce Blvd, Miami, FL" },
      { name: "IronWorks Tools", email: "supply@ironworks.de", phone: "+49 30 555 0122", address: "Werkstrasse 7, Berlin" },
    ].map((s) => db.supplier.create({ data: s }))
  );

  // Warehouses
  const warehouses = await db.$transaction(
    [
      { name: "Central Hub", location: "Dallas, TX", capacity: 50000 },
      { name: "East Coast DC", location: "Newark, NJ", capacity: 32000 },
      { name: "West Coast DC", location: "Long Beach, CA", capacity: 38000 },
      { name: "Midwest Facility", location: "Chicago, IL", capacity: 24000 },
    ].map((w) => db.warehouse.create({ data: w }))
  );

  const [catElec, catApparel, catHome, catOffice, catTools] = categories;
  const [sTech, sApparel, sNordic, sGreen, sIron] = suppliers;
  const [wCentral, wEast, wWest, wMid] = warehouses;

  const productsData = [
    // Electronics
    { name: "Aurora Wireless Earbuds Pro", sku: "ELEC-AWEP-001", categoryId: catElec.id, supplierId: sTech.id, warehouseId: wCentral.id, cost: 42, price: 89.99, unit: "pcs", quantity: 340, reorderLevel: 60, status: "ACTIVE" },
    { name: "Nimbus 4K Action Camera", sku: "ELEC-N4KC-002", categoryId: catElec.id, supplierId: sTech.id, warehouseId: wWest.id, cost: 120, price: 249, unit: "pcs", quantity: 78, reorderLevel: 30, status: "ACTIVE" },
    { name: "Pulse Smartwatch Series 7", sku: "ELEC-PSW7-003", categoryId: catElec.id, supplierId: sTech.id, warehouseId: wEast.id, cost: 95, price: 199, unit: "pcs", quantity: 12, reorderLevel: 25, status: "LOW_STOCK" },
    { name: "Volt 65W GaN Charger", sku: "ELEC-V65W-004", categoryId: catElec.id, supplierId: sTech.id, warehouseId: wMid.id, cost: 14, price: 34.99, unit: "pcs", quantity: 0, reorderLevel: 80, status: "OUT_OF_STOCK" },
    { name: "Lumen LED Desk Lamp", sku: "ELEC-LLDL-005", categoryId: catElec.id, supplierId: sNordic.id, warehouseId: wCentral.id, cost: 18, price: 49, unit: "pcs", quantity: 210, reorderLevel: 40, status: "ACTIVE" },
    // Apparel
    { name: "Summit Fleece Hoodie", sku: "APPR-SFHD-006", categoryId: catApparel.id, supplierId: sApparel.id, warehouseId: wEast.id, cost: 22, price: 59, unit: "pcs", quantity: 156, reorderLevel: 50, status: "ACTIVE" },
    { name: "Trek Performance Tee", sku: "APPR-TPTT-007", categoryId: catApparel.id, supplierId: sApparel.id, warehouseId: wWest.id, cost: 8, price: 24, unit: "pcs", quantity: 8, reorderLevel: 60, status: "LOW_STOCK" },
    { name: "Cloud Walker Sneakers", sku: "APPR-CWSN-008", categoryId: catApparel.id, supplierId: sApparel.id, warehouseId: wCentral.id, cost: 38, price: 99, unit: "pairs", quantity: 92, reorderLevel: 30, status: "ACTIVE" },
    // Home & Kitchen
    { name: "Ceramic Nonstick Pan 10\"", sku: "HOME-CNPP-009", categoryId: catHome.id, supplierId: sNordic.id, warehouseId: wMid.id, cost: 16, price: 44, unit: "pcs", quantity: 130, reorderLevel: 35, status: "ACTIVE" },
    { name: "Stainless Steel Knife Set", sku: "HOME-SSKS-010", categoryId: catHome.id, supplierId: sNordic.id, warehouseId: wEast.id, cost: 34, price: 89, unit: "sets", quantity: 64, reorderLevel: 20, status: "ACTIVE" },
    { name: "Bamboo Cutting Board", sku: "HOME-BCCB-011", categoryId: catHome.id, supplierId: sNordic.id, warehouseId: wWest.id, cost: 9, price: 22, unit: "pcs", quantity: 5, reorderLevel: 40, status: "LOW_STOCK" },
    // Office Supplies
    { name: "Ergo Mesh Office Chair", sku: "OFFC-EMOC-012", categoryId: catOffice.id, supplierId: sGreen.id, warehouseId: wCentral.id, cost: 88, price: 219, unit: "pcs", quantity: 47, reorderLevel: 15, status: "ACTIVE" },
    { name: "Premium Gel Pens (Pack 12)", sku: "OFFC-PGPP-013", categoryId: catOffice.id, supplierId: sGreen.id, warehouseId: wMid.id, cost: 4, price: 12, unit: "packs", quantity: 320, reorderLevel: 80, status: "ACTIVE" },
    { name: "Adjustable Standing Desk", sku: "OFFC-ASDD-014", categoryId: catOffice.id, supplierId: sGreen.id, warehouseId: wEast.id, cost: 180, price: 399, unit: "pcs", quantity: 0, reorderLevel: 10, status: "OUT_OF_STOCK" },
    // Tools
    { name: "Cordless Drill Driver 20V", sku: "TOOL-CDDD-015", categoryId: catTools.id, supplierId: sIron.id, warehouseId: wWest.id, cost: 56, price: 129, unit: "pcs", quantity: 88, reorderLevel: 25, status: "ACTIVE" },
    { name: "Precision Screwdriver Kit", sku: "TOOL-PSDK-016", categoryId: catTools.id, supplierId: sIron.id, warehouseId: wCentral.id, cost: 12, price: 29, unit: "kits", quantity: 140, reorderLevel: 40, status: "ACTIVE" },
    { name: "Digital Laser Tape Measure", sku: "TOOL-DLTM-017", categoryId: catTools.id, supplierId: sIron.id, warehouseId: wMid.id, cost: 19, price: 49, unit: "pcs", quantity: 18, reorderLevel: 30, status: "LOW_STOCK" },
  ];

  const products = await db.$transaction(productsData.map((p) => db.product.create({ data: p })));

  // Orders — generate a spread across the last ~60 days
  const now = new Date();
  const orderTypes = ["PURCHASE", "SALE", "TRANSFER"];
  const orderStatuses = ["PENDING", "COMPLETED", "CANCELLED"];
  let orderCount = 1000;
  for (let i = 0; i < 42; i++) {
    const product = products[Math.floor(Math.random() * products.length)];
    const type = orderTypes[Math.floor(Math.random() * orderTypes.length)];
    const qty = Math.floor(Math.random() * 40) + 1;
    const unitPrice = type === "SALE" ? product.price : product.cost;
    const daysAgo = Math.floor(Math.random() * 60);
    const created = new Date(now.getTime() - daysAgo * 86400000 - Math.floor(Math.random() * 86400000));
    orderCount += 1;
    await db.order.create({
      data: {
        orderNumber: `ORD-${orderCount}`,
        type,
        supplierId: type === "SALE" ? null : product.supplierId,
        productId: product.id,
        quantity: qty,
        unitPrice,
        totalAmount: Math.round(qty * unitPrice * 100) / 100,
        status: orderStatuses[Math.floor(Math.random() * orderStatuses.length)],
        note: type === "TRANSFER" ? "Inter-warehouse transfer" : type === "PURCHASE" ? "Restock from supplier" : "Customer sale",
        createdAt: created,
        updatedAt: created,
      },
    });
  }

  console.log("Seed complete:", { categories: categories.length, suppliers: suppliers.length, warehouses: warehouses.length, products: products.length });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
