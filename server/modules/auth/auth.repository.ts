import { UserModel } from './user.model.js';
import { User, UserRole } from './auth.types.js';

function mapDocToUser(doc: any): User {
  return {
    id: doc._id?.toString() || doc.id,
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: (doc.role as UserRole) || 'USER',
    failedLoginAttempts: doc.failedLoginAttempts ?? 0,
    lockUntil: doc.lockUntil ?? null,
    preferredCurrency: doc.preferredCurrency || 'USD',
    hasCompletedOnboarding: Boolean(doc.hasCompletedOnboarding),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export class AuthRepository {
  async findAll(): Promise<User[]> {
    const docs = await UserModel.find().sort({ createdAt: -1 }).lean();
    return docs.map(mapDocToUser);
  }

  async findByEmail(email: string): Promise<User | null> {
    const doc = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    }).lean();
    return doc ? mapDocToUser(doc) : null;
  }

  async findById(id: string): Promise<User | null> {
    const doc = await UserModel.findById(id).lean();
    return doc ? mapDocToUser(doc) : null;
  }

  async create(userData: {
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
    preferredCurrency?: string;
    hasCompletedOnboarding?: boolean;
  }): Promise<User> {
    const created = await UserModel.create({
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      passwordHash: userData.passwordHash,
      role: userData.role || 'USER',
      preferredCurrency: userData.preferredCurrency || 'USD',
      hasCompletedOnboarding: Boolean(userData.hasCompletedOnboarding),
      failedLoginAttempts: 0,
      lockUntil: null,
    });
    return mapDocToUser(created.toObject());
  }

  async update(id: string, updates: Partial<User>): Promise<User | null> {
    const allowedUpdates: Record<string, any> = { updatedAt: new Date() };
    if (updates.name !== undefined) allowedUpdates.name = updates.name;
    if (updates.preferredCurrency !== undefined) allowedUpdates.preferredCurrency = updates.preferredCurrency;
    if (updates.hasCompletedOnboarding !== undefined) allowedUpdates.hasCompletedOnboarding = updates.hasCompletedOnboarding;
    if (updates.passwordHash !== undefined) allowedUpdates.passwordHash = updates.passwordHash;
    if (updates.role !== undefined) allowedUpdates.role = updates.role;
    if (updates.failedLoginAttempts !== undefined) allowedUpdates.failedLoginAttempts = updates.failedLoginAttempts;
    if (updates.lockUntil !== undefined) allowedUpdates.lockUntil = updates.lockUntil;

    const updated = await UserModel.findByIdAndUpdate(
      id,
      { $set: allowedUpdates },
      { new: true }
    ).lean();
    return updated ? mapDocToUser(updated) : null;
  }

  async updateFailedAttempts(
    id: string,
    attempts: number,
    lockUntil: number | null
  ): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      $set: {
        failedLoginAttempts: attempts,
        lockUntil: lockUntil,
      },
    });
  }

  async resetFailedAttempts(id: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      $set: {
        failedLoginAttempts: 0,
        lockUntil: null,
      },
    });
  }
}

export const authRepository = new AuthRepository();
