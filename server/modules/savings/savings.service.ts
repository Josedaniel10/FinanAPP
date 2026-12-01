import { savingsRepository, SavingsRepository } from './savings.repository.js';
import { SavingsGoal } from './savings.model.js';
import { accountRepository, AccountRepository } from '../accounts/account.repository.js';
import { AppError } from '../../errors/app-error.js';

export interface CreateSavingsGoalDto {
  name: string;
  targetAmount: number;
  currentAmount?: number;
  targetDate?: string;
  color?: string;
  icon?: string;
  accountId?: string;
}

export interface UpdateSavingsGoalDto {
  name?: string;
  targetAmount?: number;
  currentAmount?: number;
  targetDate?: string;
  color?: string;
  icon?: string;
  accountId?: string;
}

export class SavingsService {
  constructor(
    private readonly repository: SavingsRepository = savingsRepository,
    private readonly accRepo: AccountRepository = accountRepository
  ) {}

  async getUserGoals(userId: string): Promise<SavingsGoal[]> {
    return this.repository.findByUserId(userId);
  }

  async createGoal(userId: string, dto: CreateSavingsGoalDto): Promise<SavingsGoal> {
    if (!dto.name || !dto.name.trim()) {
      throw new AppError(400, 'El nombre de la meta de ahorro es obligatorio.');
    }
    if (!dto.targetAmount || dto.targetAmount <= 0) {
      throw new AppError(400, 'El monto objetivo debe ser mayor que 0.');
    }

    if (dto.accountId) {
      const acc = await this.accRepo.findById(dto.accountId);
      if (!acc || acc.userId !== userId) {
        throw new AppError(404, 'La cuenta vinculada no existe o no te pertenece.');
      }
    }

    return this.repository.create({
      userId,
      name: dto.name.trim(),
      targetAmount: dto.targetAmount,
      currentAmount: dto.currentAmount ?? 0,
      targetDate: dto.targetDate,
      color: dto.color,
      icon: dto.icon,
      accountId: dto.accountId,
    });
  }

  async updateGoal(userId: string, id: string, dto: UpdateSavingsGoalDto): Promise<SavingsGoal> {
    const goal = await this.repository.findById(id);
    if (!goal || goal.userId !== userId) {
      throw new AppError(404, 'Meta de ahorro no encontrada.');
    }

    if (dto.accountId) {
      const acc = await this.accRepo.findById(dto.accountId);
      if (!acc || acc.userId !== userId) {
        throw new AppError(404, 'La cuenta vinculada no existe o no te pertenece.');
      }
    }

    const targetAmount = dto.targetAmount ?? goal.targetAmount;
    const currentAmount = dto.currentAmount ?? goal.currentAmount;
    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      throw new AppError(400, 'El monto objetivo debe ser mayor que 0.');
    }
    if (!Number.isFinite(currentAmount) || currentAmount < 0) {
      throw new AppError(400, 'El monto actual no puede ser negativo.');
    }

    const isCompleted = currentAmount >= targetAmount;
    const sanitizedUpdates: Partial<SavingsGoal> = { isCompleted };
    if (dto.name !== undefined) sanitizedUpdates.name = dto.name.trim();
    if (dto.targetAmount !== undefined) sanitizedUpdates.targetAmount = dto.targetAmount;
    if (dto.currentAmount !== undefined) sanitizedUpdates.currentAmount = dto.currentAmount;
    if (dto.targetDate !== undefined) sanitizedUpdates.targetDate = dto.targetDate;
    if (dto.color !== undefined) sanitizedUpdates.color = dto.color;
    if (dto.icon !== undefined) sanitizedUpdates.icon = dto.icon;
    if (dto.accountId !== undefined) sanitizedUpdates.accountId = dto.accountId || undefined;

    const updated = await this.repository.update(id, sanitizedUpdates);

    if (!updated) {
      throw new AppError(500, 'Error actualizando meta de ahorro.');
    }

    return updated;
  }

  async contributeToGoal(
    userId: string,
    id: string,
    amount: number,
    deductFromAccountId?: string
  ): Promise<SavingsGoal> {
    const goal = await this.repository.findById(id);
    if (!goal || goal.userId !== userId) {
      throw new AppError(404, 'Meta de ahorro no encontrada.');
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new AppError(400, 'El monto de aporte debe ser mayor que 0.');
    }

    if (deductFromAccountId) {
      const account = await this.accRepo.findById(deductFromAccountId);
      if (!account || account.userId !== userId) {
        throw new AppError(404, 'La cuenta seleccionada no existe o no te pertenece.');
      }
      await this.accRepo.updateBalance(deductFromAccountId, -amount);
    }

    const newCurrent = Math.round((goal.currentAmount + amount) * 100) / 100;
    const isCompleted = newCurrent >= goal.targetAmount;

    const updated = await this.repository.update(id, {
      currentAmount: newCurrent,
      isCompleted,
    });

    return updated!;
  }

  async deleteGoal(userId: string, id: string): Promise<void> {
    const goal = await this.repository.findById(id);
    if (!goal || goal.userId !== userId) {
      throw new AppError(404, 'Meta de ahorro no encontrada.');
    }

    await this.repository.delete(id);
  }
}

export const savingsService = new SavingsService();
