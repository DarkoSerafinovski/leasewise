"use client";

import React, { ReactNode } from "react";

interface BaseSliderProps {
  label: string;
  icon?: ReactNode;
  displayValue: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}

export function BaseSlider({
  label,
  icon,
  displayValue,
  min,
  max,
  step,
  value,
  onChange,
}: BaseSliderProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-xs">
        <label className="text-muted-foreground font-medium flex items-center gap-1">
          {icon}
          {label}
        </label>
        <span className="font-bold text-foreground text-sm">
          {displayValue}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-accent rounded-lg appearance-none cursor-pointer accent-primary transition-all focus:outline-none focus:ring-1 focus:ring-primary"
      />
    </div>
  );
}
