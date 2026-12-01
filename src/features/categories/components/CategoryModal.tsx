import React, { useState, useEffect } from 'react';
import {
  Tag,
  TrendingDown,
  TrendingUp,
  Check,
  ShoppingCart,
  Home,
  Car,
  Utensils,
  HeartPulse,
  GraduationCap,
  Briefcase,
  DollarSign,
  PiggyBank,
  Sparkles,
  Plane,
  Music,
  Film,
  Gamepad2,
  Gift,
  Fuel,
  Coffee,
  Crown,
  LucideIcon,
} from 'lucide-react';
import { Category, CategoryType, CreateCategoryPayload } from '../types';
import { useAuth } from '../../auth/hooks/useAuth';
import { DSBottomSheet, DSButton, DSInput, DSAlert } from '../../../design-system';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateCategoryPayload) => Promise<Category | void>;
  initialCategory?: Category | null;
  defaultType?: CategoryType;
}

const PRESET_COLORS = [
  '#16A34A',
  '#65A30D',
  '#11181C',
  '#0284C7',
  '#2563EB',
  '#E11D48',
  '#DC2626',
  '#EA580C',
  '#D97706',
  '#475569',
];

const AVAILABLE_ICONS: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'Tag', label: 'Etiqueta', icon: Tag },
  { name: 'Utensils', label: 'Comida', icon: Utensils },
  { name: 'ShoppingCart', label: 'Compras', icon: ShoppingCart },
  { name: 'Home', label: 'Vivienda', icon: Home },
  { name: 'Car', label: 'Auto', icon: Car },
  { name: 'Fuel', label: 'Combustible', icon: Fuel },
  { name: 'Coffee', label: 'Café', icon: Coffee },
  { name: 'HeartPulse', label: 'Salud', icon: HeartPulse },
  { name: 'GraduationCap', label: 'Educación', icon: GraduationCap },
  { name: 'Briefcase', label: 'Trabajo', icon: Briefcase },
  { name: 'DollarSign', label: 'Dinero', icon: DollarSign },
  { name: 'PiggyBank', label: 'Ahorro', icon: PiggyBank },
  { name: 'Gift', label: 'Regalo', icon: Gift },
  { name: 'Plane', label: 'Viajes', icon: Plane },
  { name: 'Music', label: 'Música', icon: Music },
  { name: 'Film', label: 'Cine', icon: Film },
  { name: 'Gamepad2', label: 'Juegos', icon: Gamepad2 },
  { name: 'Sparkles', label: 'Varios', icon: Sparkles },
];

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialCategory,
  defaultType = 'EXPENSE',
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>(defaultType);
  const [color, setColor] = useState('#16A34A');
  const [icon, setIcon] = useState('Tag');
  const [isDefault, setIsDefault] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      if (initialCategory) {
        setName(initialCategory.name);
        setType(initialCategory.type);
        setColor(initialCategory.color || '#16A34A');
        setIcon(initialCategory.icon || 'Tag');
        setIsDefault(initialCategory.userId === null);
      } else {
        setName('');
        setType(defaultType);
        setColor(defaultType === 'INCOME' ? '#16A34A' : '#DC2626');
        setIcon('Tag');
        setIsDefault(false);
      }
    }
  }, [isOpen, initialCategory, defaultType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('El nombre de la categoría debe tener al menos 2 caracteres.');
      return;
    }

    if (trimmed.length > 50) {
      setError('El nombre de la categoría no puede exceder los 50 caracteres.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        name: trimmed,
        type,
        color,
        icon,
        isDefault: isAdmin ? isDefault : undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Error al guardar la categoría.');
    } finally {
      setLoading(false);
    }
  };

  const SelectedIconComponent =
    AVAILABLE_ICONS.find((i) => i.name === icon)?.icon || Tag;

  return (
    <DSBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      maxHeight="90"
      title={
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: color }}
          >
            <SelectedIconComponent className="w-4 h-4" />
          </div>
          <span>{initialCategory ? 'Editar categoría' : 'Nueva categoría'}</span>
        </div>
      }
      subtitle={type === 'INCOME' ? 'Categoría para registrar ingresos' : 'Categoría para organizar tus gastos'}
      footer={
        <div className="flex gap-3">
          <DSButton
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={loading}
            className="flex-1 min-h-[48px]"
          >
            Cancelar
          </DSButton>
          <DSButton
            type="submit"
            variant="primary"
            size="md"
            isLoading={loading}
            onClick={handleSubmit}
            className="flex-1 min-h-[48px]"
          >
            {initialCategory ? 'Actualizar categoría' : 'Guardar categoría'}
          </DSButton>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <DSAlert type="error" message={error} onClose={() => setError(null)} />}

        {/* Type Selector */}
        <div>
          <label className="block text-xs font-semibold text-[#11181C] mb-2">
            Tipo de categoría
          </label>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F3F5F4] border border-[#EAEDEB] rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setType('EXPENSE');
                if (!initialCategory && color === '#16A34A') setColor('#DC2626');
              }}
              className={`min-h-[42px] px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                type === 'EXPENSE'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-[#687076] hover:text-[#11181C]'
              }`}
            >
              <TrendingDown className="w-4 h-4" />
              <span>Gasto</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setType('INCOME');
                if (!initialCategory && color === '#DC2626') setColor('#16A34A');
              }}
              className={`min-h-[42px] px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                type === 'INCOME'
                  ? 'bg-[#A3F732] text-[#0F1705] shadow-xs'
                  : 'text-[#687076] hover:text-[#11181C]'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Ingreso</span>
            </button>
          </div>
        </div>

        {/* Name */}
        <DSInput
          label="Nombre de la categoría"
          required
          placeholder="Ej. Gimnasio, Freelance, Mascotas..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          leftIcon={<Tag className="w-4 h-4" />}
        />

        {/* Color Picker Palette */}
        <div>
          <label className="block text-xs font-semibold text-[#11181C] mb-2">
            Color distintivo
          </label>
          <div className="flex flex-wrap gap-2.5 items-center">
            {PRESET_COLORS.map((c) => {
              const isSelected = color.toLowerCase() === c.toLowerCase();
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                    isSelected ? 'scale-110 ring-2 ring-offset-2 ring-[#11181C]' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Icon Selector Grid */}
        <div>
          <label className="block text-xs font-semibold text-[#11181C] mb-2">
            Icono representativo
          </label>
          <div className="grid grid-cols-6 sm:grid-cols-9 gap-2 p-2.5 bg-[#F6F8F7] rounded-2xl border border-[#EAEDEB]">
            {AVAILABLE_ICONS.map((item) => {
              const IconComponent = item.icon;
              const isSelected = icon === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setIcon(item.name)}
                  className={`h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#ECFCCB] ring-2 ring-[#11181C] text-[#3F6212]'
                      : 'text-[#687076] hover:bg-white hover:text-[#11181C]'
                  }`}
                  title={item.label}
                >
                  <IconComponent className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Admin Global Default Toggle */}
        {isAdmin && (
          <div className="p-4 bg-[#ECFCCB]/70 border border-[#A3F732] rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#11181C] text-[#A3F732] flex items-center justify-center shrink-0">
                <Crown className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#11181C] truncate">
                  Categoría predeterminada global
                </p>
                <p className="text-[11px] text-[#3F6212]">
                  Visible para todos los usuarios de Caudal.
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-[#EAEDEB] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[#EAEDEB] after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#11181C]"></div>
            </label>
          </div>
        )}
      </form>
    </DSBottomSheet>
  );
};
