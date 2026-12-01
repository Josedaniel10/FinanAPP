import bcrypt from 'bcryptjs';
import { UserModel } from '../modules/auth/user.model.js';
import { AccountModel } from '../modules/accounts/account.model.js';
import { CategoryModel } from '../modules/categories/category.model.js';
import { DEFAULT_SYSTEM_CATEGORIES } from './seed-categories.js';
import { env } from '../config/env.js';

export async function runDatabaseSeed(): Promise<void> {
  // 1. Seed System Categories
  const categoriesCount = await CategoryModel.countDocuments();
  if (categoriesCount === 0) {
    console.log('🌱 [MongoDB Seed] Inicializando categorías del sistema...');
    const now = new Date().toISOString();
    const categoriesToSeed = DEFAULT_SYSTEM_CATEGORIES.map((cat, idx) => ({
      _id: `cat-system-${idx + 1}`,
      userId: null,
      name: cat.name,
      type: cat.type,
      icon: cat.icon,
      color: cat.color,
      createdAt: now,
      updatedAt: now,
    }));
    await CategoryModel.insertMany(categoriesToSeed);
    console.log(`✅ [MongoDB Seed] ${categoriesToSeed.length} categorías del sistema sembradas.`);
  }

  // 2. Seed initial Admin user only if explicitly configured via ADMIN_SEED_PASSWORD
  if (env.ADMIN_SEED_PASSWORD) {
    const adminEmail = 'demo@finanapp.com';
    const existingAdmin = await UserModel.findOne({ email: adminEmail });

    if (!existingAdmin) {
      const adminUserId = 'user-admin-001';
      const passwordHash = bcrypt.hashSync(env.ADMIN_SEED_PASSWORD, 10);

      await UserModel.create({
        _id: adminUserId,
        name: 'Administrador Principal',
        email: adminEmail,
        passwordHash,
        role: 'ADMIN',
        failedLoginAttempts: 0,
        lockUntil: null,
      });

      await AccountModel.create({
        _id: 'acc-admin-001',
        userId: adminUserId,
        name: 'Cuenta Principal',
        type: 'CASH',
        balance: 2500.0,
        currency: 'USD',
        isDefault: true,
      });

      console.log('✅ [MongoDB Seed] Administrador inicial configurado desde variables de entorno.');
    }
  }
}
