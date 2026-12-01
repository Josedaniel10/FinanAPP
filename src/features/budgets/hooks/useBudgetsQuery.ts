import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetService } from '../services/budget.service';
import { CreateBudgetPayload, UpdateBudgetPayload } from '../types';

export const BUDGET_KEYS = {
  all: ['budgets'] as const,
  list: () => ['budgets', 'list'] as const,
  summary: () => ['budgets', 'summary'] as const,
  detail: (id: string) => ['budgets', 'detail', id] as const,
};

export function useBudgetsQuery(enabled = true) {
  return useQuery({
    queryKey: BUDGET_KEYS.list(),
    queryFn: async () => {
      const res = await budgetService.getBudgets();
      return res.data || [];
    },
    enabled,
  });
}

export function useBudgetSummaryQuery(enabled = true) {
  return useQuery({
    queryKey: BUDGET_KEYS.summary(),
    queryFn: async () => {
      const res = await budgetService.getSummary();
      return res.data || null;
    },
    enabled,
  });
}

export function useBudgetDetailQuery(id: string | null, enabled = true) {
  return useQuery({
    queryKey: BUDGET_KEYS.detail(id || 'none'),
    queryFn: async () => {
      if (!id) return null;
      const res = await budgetService.getBudgetById(id);
      return res.data || null;
    },
    enabled: Boolean(id) && enabled,
  });
}

export function useCreateBudgetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBudgetPayload) => budgetService.createBudget(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BUDGET_KEYS.all });
    },
  });
}

export function useUpdateBudgetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBudgetPayload }) =>
      budgetService.updateBudget(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BUDGET_KEYS.all });
    },
  });
}

export function useDeleteBudgetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => budgetService.deleteBudget(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BUDGET_KEYS.all });
    },
  });
}
