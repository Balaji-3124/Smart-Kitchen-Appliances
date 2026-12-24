"use client";

import { useState } from "react";
import type { Product } from "@/types/api";

export default function CompareClient({ products }: { products: Product[] }) {
  const [selected, setSelected] = useState<number[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ska_compare") ?? "[]") as number[];
      return saved.filter((id) => products.some((product) => product.id === id)).slice(0, 3);
    } catch {
      return [];
    }
  });

  function toggle(id: number) {
    setSelected((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : current.length < 3 ? [...current, id] : current;
      localStorage.setItem("ska_compare", JSON.stringify(next));
      return next;
    });
  }

  const chosen = selected.map((id) => products.find((product) => product.id === id)).filter((item): item is Product => Boolean(item));

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {products.slice(0, 24).map((product) => (
          <button key={product.id} type="button" onClick={() => toggle(product.id)} aria-pressed={selected.includes(product.id)} className={`rounded-xl border p-4 text-left ${selected.includes(product.id) ? "border-brand bg-brand/5" : "border-border bg-surface"}`}>
            <span className="font-semibold">{product.name}</span><br />
            <span className="text-sm text-text-secondary">{product.brand_name}</span>
          </button>
        ))}
      </div>
      {chosen.length > 0 && (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse rounded-2xl bg-surface text-sm">
            <thead><tr><th className="border border-border p-4 text-left">Attribute</th>{chosen.map((product) => <th key={product.id} className="border border-border p-4">{product.name}</th>)}</tr></thead>
            <tbody>
              <tr><th className="border border-border p-4 text-left">Brand</th>{chosen.map((product) => <td key={product.id} className="border border-border p-4">{product.brand_name}</td>)}</tr>
              <tr><th className="border border-border p-4 text-left">Price</th>{chosen.map((product) => <td key={product.id} className="border border-border p-4">₹{Number(product.price).toLocaleString("en-IN")}</td>)}</tr>
              <tr><th className="border border-border p-4 text-left">Rating</th>{chosen.map((product) => <td key={product.id} className="border border-border p-4">{product.average_rating ? Number(product.average_rating).toFixed(1) : "Not available"}</td>)}</tr>
              <tr><th className="border border-border p-4 text-left">Specifications</th>{chosen.map((product) => <td key={product.id} className="border border-border p-4">{Object.entries(product.specifications).map(([key, value]) => <span key={key} className="block">{key}: {String(value)}</span>)}</td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
