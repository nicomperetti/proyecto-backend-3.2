import { ProductRepository } from '../repositories/product.repository.js';
import { PRODUCT_STATUS, DEFAULTS } from '../constants/index.js';
import { HttpError } from '../utils/http-error.js';
import { assertObjectId, parsePagination } from '../utils/validators.js';

export class ProductService {
  constructor(repository = new ProductRepository()) {
    this.repository = repository;
  }

  async getAll(query) {
    const { page, limit } = parsePagination(query, DEFAULTS);
    const status = query.status || undefined;
    if (status && !Object.values(PRODUCT_STATUS).includes(status)) {
      throw new HttpError(400, 'El estado de producto indicado no es válido.');
    }
    return this.repository.getAll({ page, limit, status, search: query.search?.trim() || undefined });
  }

  async getById(id) {
    assertObjectId(id);
    const product = await this.repository.getById(id);
    if (!product) throw new HttpError(404, 'Producto no encontrado.');
    return product;
  }

  async create(payload) {
    const name = payload.name?.trim();
    const price = Number(payload.price);
    const stock = Number(payload.stock ?? 0);
    if (!name) throw new HttpError(400, 'El nombre del producto es obligatorio.');
    if (!Number.isFinite(price) || price < 0) throw new HttpError(400, 'El precio debe ser un número mayor o igual a cero.');
    if (!Number.isInteger(stock) || stock < 0) throw new HttpError(400, 'El stock debe ser un entero mayor o igual a cero.');
    return this.repository.create({
      name, description: payload.description?.trim() || '',
      price, stock,
      status: stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK
    });
  }

  async update(id, payload) {
    assertObjectId(id);
    const data = {};
    if (payload.name !== undefined) {
      if (!payload.name.trim()) throw new HttpError(400, 'El nombre no puede estar vacío.');
      data.name = payload.name.trim();
    }
    if (payload.description !== undefined) data.description = payload.description.trim();
    if (payload.price !== undefined) {
      const price = Number(payload.price);
      if (!Number.isFinite(price) || price < 0) throw new HttpError(400, 'El precio debe ser mayor o igual a cero.');
      data.price = price;
    }
    if (payload.stock !== undefined) {
      const stock = Number(payload.stock);
      if (!Number.isInteger(stock) || stock < 0) throw new HttpError(400, 'El stock debe ser un entero mayor o igual a cero.');
      data.stock = stock;
      data.status = stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK;
    }
    if (!Object.keys(data).length) throw new HttpError(400, 'No hay campos válidos para actualizar.');
    const product = await this.repository.update(id, data);
    if (!product) throw new HttpError(404, 'Producto no encontrado.');
    return product;
  }

  async delete(id) {
    assertObjectId(id);
    const deleted = await this.repository.softDelete(id);
    if (!deleted) throw new HttpError(404, 'Producto no encontrado.');
    return { message: 'Producto desactivado correctamente.' };
  }
}
