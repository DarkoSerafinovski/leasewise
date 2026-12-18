"use client";

import React from "react";
import { CreateFinancialProductForm } from "../components/CreateFinancialProductForm";

export default function CreateFinancialProductView() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <CreateFinancialProductForm />
      </div>
    </div>
  );
}
