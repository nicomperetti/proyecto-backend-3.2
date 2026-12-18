import { User } from '../models/user.model.js';

const SAFE_FIELDS = 'firstName lastName email role createdAt updatedAt';

export class UserRepository {
  async getAll({ page, limit }) {
    const filter = { isActive: true };
    const [items, total] = await Promise.all([
      User.find(filter).select(SAFE_FIELDS).sort({ createdAt: -1 })
        .skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(filter)
    ]);
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getById(id) {
    return User.findOne({ _id: id, isActive: true }).select(SAFE_FIELDS).lean();
  }

  async findByEmail(email) {
    return User.findOne({ email }).select('+password').lean();
  }

  async create(data) {
    const user = await User.create(data);
    return this.getById(user._id);
  }

  async update(id, data) {
    return User.findOneAndUpdate(
      { _id: id, isActive: true },
      { $set: data },
      { new: true, runValidators: true }
    ).select(SAFE_FIELDS).lean();
  }

  async softDelete(id) {
    return User.findOneAndUpdate(
      { _id: id, isActive: true },
      { $set: { isActive: false } },
      { new: true }
    ).select('_id').lean();
  }
}
