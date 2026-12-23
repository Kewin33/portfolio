"use client";

import React from "react";
import { textOn } from "./timelineLayout";

export default function Tag({
  name,
  color,
  className = "",
}: {
  name: string;
  color?: string | null;
  className?: string;
}) {
  const bg = color || "#9CA3AF"; // default gray-400
  const textColor = textOn(bg);

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-sm font-medium ${className}`}
      style={{ backgroundColor: bg, color: textColor }}
    >
      {name}
    </span>
  );
}
