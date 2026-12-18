import bcrypt from 'bcrypt';
import { UserRepository } from '../repositories/user.repository.js';
import { USER_ROLES, DEFAULTS } from '../constants/index.js';
import { HttpError } from '../utils/http-error.js';
import { assertObjectId, parsePagination } from '../utils/validators.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class UserService {
  constructor(repository = new UserRepository()) {
    this.repository = repository;
  }

  async getAll(query) {
    return this.repository.getAll(parsePagination(query, DEFAULTS));
  }

  async getById(id) {
    assertObjectId(id);
    const user = await this.repository.getById(id);
    if (!user) throw new HttpError(404, 'Usuario no encontrado.');
    return user;
  }

  async create(payload) {
    const firstName = payload.firstName?.trim();
    const lastName = payload.lastName?.trim();
    const email = payload.email?.trim().toLowerCase();
    const password = payload.password;
    const role = payload.role || DEFAULTS.USER_ROLE;

    if (!firstName || !lastName) throw new HttpError(400, 'Nombre y apellido son obligatorios.');
    if (!email || !EMAIL_PATTERN.test(email)) throw new HttpError(400, 'El email no tiene un formato válido.');
    if (typeof password !== 'string' || password.length < 8) throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres.');
    if (!Object.values(USER_ROLES).includes(role)) throw new HttpError(400, 'El rol indicado no es válido.');
    if (await this.repository.findByEmail(email)) throw new HttpError(409, 'Ya existe un usuario con ese email.');

    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      return await this.repository.create({ firstName, lastName, email, password: hashedPassword, role });
    } catch (error) {
      if (error.code === 11000) throw new HttpError(409, 'Ya existe un usuario con ese email.');
      throw error;
    }
  }

  async update(id, payload) {
    assertObjectId(id);
    const data = {};
    if (payload.firstName !== undefined) {
      if (!payload.firstName.trim()) throw new HttpError(400, 'El nombre no puede estar vacío.');
      data.firstName = payload.firstName.trim();
    }
    if (payload.lastName !== undefined) {
      if (!payload.lastName.trim()) throw new HttpError(400, 'El apellido no puede estar vacío.');
      data.lastName = payload.lastName.trim();
    }
    if (payload.email !== undefined) {
      const email = payload.email.trim().toLowerCase();
      if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, 'El email no tiene un formato válido.');
      const existing = await this.repository.findByEmail(email);
      if (existing && String(existing._id) !== id) throw new HttpError(409, 'Ya existe un usuario con ese email.');
      data.email = email;
    }
    if (payload.role !== undefined) {
      if (!Object.values(USER_ROLES).includes(payload.role)) throw new HttpError(400, 'El rol indicado no es válido.');
      data.role = payload.role;
    }
    if (payload.password !== undefined) {
      if (typeof payload.password !== 'string' || payload.password.length < 8) throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres.');
      data.password = await bcrypt.hash(payload.password, 10);
    }
    if (!Object.keys(data).length) throw new HttpError(400, 'No hay campos válidos para actualizar.');
    const user = await this.repository.update(id, data);
    if (!user) throw new HttpError(404, 'Usuario no encontrado.');
    return user;
  }

  async delete(id) {
    assertObjectId(id);
    const deleted = await this.repository.softDelete(id);
    if (!deleted) throw new HttpError(404, 'Usuario no encontrado.');
    return { message: 'Usuario desactivado correctamente.' };
  }
}
