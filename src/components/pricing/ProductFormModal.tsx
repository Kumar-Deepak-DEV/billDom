"use client";

import React, { useState } from "react";
import { Modal } from "@/components/UiPrimitives";
import type { Product } from "@/lib/types";

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  editingProduct: Product | null;
  onSave: (payload: { name: string; category: string; description: string }) => void;
}

export function ProductFormModal({
  open,
  onClose,
  editingProduct,
  onSave,
}: ProductFormModalProps) {
  const [name, setName] = useState(editingProduct?.name ?? "");
  const [category, setCategory] = useState(editingProduct?.category ?? "Core SaaS");
  const [description, setDescription] = useState(
    editingProduct?.description ?? ""
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      category: category.trim() || "Service",
      description: description.trim(),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProduct ? "Edit Product" : "Create Product or Service"}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Product / Service Name *
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Cloud Platform"
            className="w-full px-3 py-2 rounded-lg border border-slate-200"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Category
          </label>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Core SaaS, Add-on, Services"
            className="w-full px-3 py-2 rounded-lg border border-slate-200"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what customers receive with this product..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200"
          />
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] text-white font-medium"
          >
            {editingProduct ? "Save Product" : "Create Product"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
