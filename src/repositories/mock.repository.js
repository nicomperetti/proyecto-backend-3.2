import { User } from '../models/user.model.js';
import { Order } from '../models/order.model.js';
import { Delivery } from '../models/delivery.model.js';
import { USER_ROLES } from '../constants/index.js';
export class MockRepository {
  async insertSeedData({ users, orders, deliveries }) {
    const insertedUsers = await User.insertMany(users, { ordered: true });
    const insertedOrders = await Order.insertMany(orders, { ordered: true });
    const insertedDeliveries = await Delivery.insertMany(deliveries, { ordered: true });
    return { users: insertedUsers.length, couriers: insertedUsers.filter(u => u.role === USER_ROLES.COURIER).length, orders: insertedOrders.length, deliveries: insertedDeliveries.length };
  }
  async getCounts() {
    const [users, couriers, orders, deliveries] = await Promise.all([
      User.countDocuments({ isActive: true }), User.countDocuments({ isActive: true, role: USER_ROLES.COURIER }), Order.countDocuments(), Delivery.countDocuments()
    ]);
    return { users, couriers, orders, deliveries };
  }
}
