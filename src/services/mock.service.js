import bcrypt from 'bcrypt';
import { faker } from '@faker-js/faker';
import { MockRepository } from '../repositories/mock.repository.js';
import { USER_ROLES, ORDER_STATUS, ORDER_PRIORITY, DELIVERY_STATUS, DEFAULTS } from '../constants/index.js';
import { HttpError } from '../utils/http-error.js';
const pick = obj => faker.helpers.arrayElement(Object.values(obj));
const newId = () => faker.database.mongodbObjectId();
export class MockService {
  constructor(repository = new MockRepository()) { this.repository = repository; }
  validateQty(raw) {
    const qty = raw === undefined ? DEFAULTS.MOCK_QTY : Number(raw);
    if (!Number.isInteger(qty) || qty < 1 || qty > DEFAULTS.MAX_MOCK_QTY) throw new HttpError(400, `qty debe ser un entero entre 1 y ${DEFAULTS.MAX_MOCK_QTY}.`);
    return qty;
  }
  makeUser(role) {
    const firstName = faker.person.firstName(), lastName = faker.person.lastName();
    return { _id: newId(), firstName, lastName, email: faker.internet.email({ firstName, lastName }).toLowerCase(), password: 'ShipNow123!', role, isActive: true, createdAt: new Date() };
  }
  makeBundle(qty) {
    const customers = Array.from({ length: qty }, () => this.makeUser(USER_ROLES.USER));
    const couriers = Array.from({ length: Math.max(1, Math.ceil(qty / 3)) }, () => this.makeUser(USER_ROLES.COURIER));
    const orders = customers.map((customer, i) => {
      const items = Array.from({ length: faker.number.int({ min: 1, max: 3 }) }, () => ({ product: null, name: faker.commerce.productName(), quantity: faker.number.int({ min: 1, max: 4 }), unitPrice: Number(faker.commerce.price({ min: 500, max: 50000, dec: 2 })) }));
      return { _id: newId(), customer: customer._id, courier: couriers[i % couriers.length]._id, items, total: Number(items.reduce((s, x) => s + x.quantity*x.unitPrice, 0).toFixed(2)), status: pick(ORDER_STATUS), priority: pick(ORDER_PRIORITY), deliveryAddress: faker.location.streetAddress({ useFullAddress: true }), createdAt: new Date() };
    });
    const deliveries = orders.map(order => ({ _id: newId(), order: order._id, courier: order.courier, trackingCode: `SN-${faker.string.alphanumeric(10).toUpperCase()}`, status: pick(DELIVERY_STATUS), estimatedDeliveryAt: faker.date.soon({ days: 5 }), deliveredAt: null, createdAt: new Date() }));
    return { customers, couriers, users: [...customers, ...couriers], orders, deliveries };
  }
  async generate(resource, rawQty) {
    const b = this.makeBundle(this.validateQty(rawQty));
    switch (resource) {
      case 'users': return b.customers.map(({ password, ...u }) => u);
      case 'couriers': return b.couriers.map(({ password, ...u }) => u);
      case 'orders': return b.orders;
      case 'deliveries': return b.deliveries;
      case 'all': return { users: b.customers.map(({ password, ...u }) => u), couriers: b.couriers.map(({ password, ...u }) => u), orders: b.orders, deliveries: b.deliveries };
      default: throw new HttpError(404, 'Tipo de recurso mock no reconocido.');
    }
  }
  async seed(rawQty) {
    const qty = this.validateQty(rawQty), b = this.makeBundle(qty);
    const passwordHash = await bcrypt.hash('ShipNow123!', 10);
    const users = b.users.map(({ password, ...u }) => ({ ...u, password: passwordHash }));
    const counts = await this.repository.insertSeedData({ users, orders: b.orders, deliveries: b.deliveries });
    return { insertados: counts.users + counts.orders + counts.deliveries, colecciones: counts, cantidadPorTipo: qty, credencialesDemo: { password: 'ShipNow123!' } };
  }
  async counts() { return this.repository.getCounts(); }
}
