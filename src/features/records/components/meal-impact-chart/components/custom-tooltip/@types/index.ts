interface ImpactData {
  timestamp: number;
  glucose?: number;
  insulin?: number;
  insulinType?: 'correction' | 'meal' | 'other';
  carbs?: number;
  protein?: number;
  fat?: number;
  fiber?: number;
  calories?: number;
}

interface RechartsPayload {
  payload: ImpactData; 
  name?: string;
  value?: number;
  color?: string;
}

export interface CustomTooltipProps {
  active?: boolean;
  payload?: RechartsPayload[];
  label?: string | number | Date;
}

export interface MacroItemProps {
  value: number;
  label: string;
  Icon: React.ElementType;
  noUnit?: boolean;
}