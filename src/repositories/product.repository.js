import { Product } from '../models/product.model.js';

export class ProductRepository {
  async getAll({ page, limit, status, search }) {
    const filter = { isActive: true };
    if (status) filter.status = status;
    if (search) filter.$text = { $search: search };

    const [items, total] = await Promise.all([
      Product.find(filter)
        .select('name description price stock status createdAt updatedAt')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter)
    ]);

    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getById(id) {
    return Product.findOne({ _id: id, isActive: true })
      .select('name description price stock status createdAt updatedAt')
      .lean();
  }

  async create(data) {
    const product = await Product.create(data);
    return this.getById(product._id);
  }

  async update(id, data) {
    return Product.findOneAndUpdate(
      { _id: id, isActive: true },
      { $set: data },
      { new: true, runValidators: true }
    ).select('name description price stock status createdAt updatedAt').lean();
  }

  async softDelete(id) {
    return Product.findOneAndUpdate(
      { _id: id, isActive: true },
      { $set: { isActive: false } },
      { new: true }
    ).select('_id').lean();
  }
}
