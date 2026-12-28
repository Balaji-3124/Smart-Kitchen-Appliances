// "use client";

// import { useEffect, useId, useMemo, useRef, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { productsApi } from "@/lib/api/catalog";
// import type { Category, Product } from "@/types/api";

// type Props = {
//   categories: Category[];
// };

// type ProductFields = {
//   id: number | string;
//   name?: string;
//   title?: string;
//   slug: string;
//   featured_image?: string | null;
//   image?: string | null;
//   price?: number | string | null;
//   brand?: string | { name?: string } | null;
//   average_rating?: number | string | null;
//   capacity?: number | string | null;
//   power?: number | string | null;
//   wattage?: number | string | null;
//   warranty?: number | string | null;
// };

// const focus =
//   "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

// const missing = "—";

// function display(value: unknown): string {
//   return typeof value === "string" || typeof value === "number"
//     ? String(value).trim() || missing
//     : missing;
// }

// function normalize(product: Product) {
//   const p = product as unknown as ProductFields;

//   const price =
//     p.price != null && p.price !== "" ? Number(p.price) : NaN;

//   const rating = Number(p.average_rating);

//   return {
//     id: String(p.id),
//     name: p.name || p.title || p.slug,
//     slug: p.slug,
//     image: p.featured_image || p.image || "",

//     price: Number.isFinite(price)
//       ? new Intl.NumberFormat("en-IN", {
//           style: "currency",
//           currency: "INR",
//           maximumFractionDigits: 0,
//         }).format(price)
//       : missing,

//     brand: display(
//       typeof p.brand === "object" ? p.brand?.name : p.brand,
//     ),

//     rating: rating > 0 ? rating.toFixed(1) : "Not rated",
//     capacity: display(p.capacity),
//     power: display(p.power ?? p.wattage),
//     warranty: display(p.warranty),
//   };
// }

// type Item = ReturnType<typeof normalize>;

// const rows = [
//   { label: "Brand", field: "brand" },
//   { label: "Capacity", field: "capacity" },
//   { label: "Power", field: "power" },
//   { label: "Warranty", field: "warranty" },
//   { label: "Price", field: "price" },
// ] as const;

// const battleThemes = [
//   {
//     accent: "#E53935",
//     glow: "rgba(229, 57, 53, 0.18)",
//     soft: "rgba(229, 57, 53, 0.06)",
//     border: "rgba(229, 57, 53, 0.45)",
//   },
//   {
//     accent: "#268BFF",
//     glow: "rgba(38, 139, 255, 0.18)",
//     soft: "rgba(38, 139, 255, 0.06)",
//     border: "rgba(38, 139, 255, 0.45)",
//   },
//   {
//     accent: "#16A34A",
//     glow: "rgba(22, 163, 74, 0.18)",
//     soft: "rgba(22, 163, 74, 0.06)",
//     border: "rgba(22, 163, 74, 0.45)",
//   },
// ];

// // Two-colour "VS" split by a diagonal lightning bolt.
// type Colors = { leftColor: string; rightColor: string };
// type DividerProps = Colors & { layout: "two" | "three" };

// function VsMark({
//   className,
//   leftColor,
//   rightColor,
// }: Colors & { className: string }) {
//   const boltId = useId();
//   const s = "M88 98C78 89 61 92 62 102C63 113 87 109 86 122C85 136 65 136 55 128";
//   // slightly longer copy, so both ends of the S get an outline
//   const edge = `M89.5 99.4L${s.slice(1)}L53.4 126.8`;

//   return (
//     <svg viewBox="0 0 100 200" className={className} fill="none">
//       <defs>
//         {/* hard colour change along the middle of the bolt */}
//         <linearGradient id={boltId} gradientUnits="userSpaceOnUse" x1="41" y1="96" x2="59" y2="104">
//           <stop offset="0.5" stopColor={leftColor} />
//           <stop offset="0.5" stopColor={rightColor} />
//         </linearGradient>
//       </defs>
//       {/* V */}
//       <path
//         d="M4 70H25L32 100L40 70H60L41 124H21Z"
//         fill={leftColor}
//         stroke="#111111"
//         strokeWidth="3"
//         strokeLinejoin="round"
//       />
//       {/* S: black outline first, colour on top */}
//       <path d={edge} stroke="#111111" strokeWidth="18" />
//       <path d={s} stroke={rightColor} strokeWidth="12" />
//       {/* Lightning */}
//       <path
//         d="M95 3L68 57H74L52 100H57L7 197L39 119H34L55 76H50Z"
//         fill={`url(#${boltId})`}
//         stroke="#111111"
//         strokeWidth="2"
//         strokeLinejoin="miter"
//       />
//     </svg>
//   );
// }

// function VsDivider({ leftColor, rightColor, layout }: DividerProps) {
//   const desktop = layout === "three" ? "lg:flex" : "md:flex";

//   return (
//     <div
//       aria-hidden="true"
//       className={`pointer-events-none absolute inset-y-0 -right-20 z-10 hidden w-20 items-center justify-center ${desktop}`}
//     >
//       <VsMark
//         className="h-24 w-12"
//         leftColor={leftColor}
//         rightColor={rightColor}
//       />
//     </div>
//   );
// }

// function MobileVsDivider({ leftColor, rightColor, layout }: DividerProps) {
//   const desktop = layout === "three" ? "lg:hidden" : "md:hidden";

//   return (
//     <div
//       aria-hidden="true"
//       className={`pointer-events-none absolute -bottom-20 left-0 z-10 flex h-16 w-full items-center justify-center ${desktop}`}
//     >
//       <VsMark
//         className="h-16 w-8 shrink-0"
//         leftColor={leftColor}
//         rightColor={rightColor}
//       />
//     </div>
//   );
// }

// function ProductSlot({
//   index,
//   item,
//   options,
//   selected,
//   onChange,
//   onRemove,
//   hasNext,
//   layout,
// }: {
//   index: number;
//   item?: Item;
//   options: Item[];
//   selected: string[];
//   onChange: (id: string) => void;
//   onRemove?: () => void;
//   hasNext: boolean;
//   layout: "two" | "three";
// }) {
//   const [open, setOpen] = useState(false);

//   const rootRef = useRef<HTMLDivElement>(null);
//   const buttonRef = useRef<HTMLButtonElement>(null);

//   const menuId = `compare-menu-${index}`;
//   const theme = battleThemes[index];
//   const nextTheme = battleThemes[index + 1];

//   useEffect(() => {
//     if (!open) return;

//     function outside(event: PointerEvent) {
//       if (!rootRef.current?.contains(event.target as Node)) {
//         setOpen(false);
//       }
//     }

//     function escape(event: globalThis.KeyboardEvent) {
//       if (event.key === "Escape") {
//         setOpen(false);
//         buttonRef.current?.focus();
//       }
//     }

//     document.addEventListener("pointerdown", outside);
//     document.addEventListener("keydown", escape);

//     return () => {
//       document.removeEventListener("pointerdown", outside);
//       document.removeEventListener("keydown", escape);
//     };
//   }, [open]);

//   return (
//     <div className="flex min-w-0 flex-col">
//       <div className="mb-2 flex items-center justify-between gap-2">
//         <label
//           htmlFor={`compare-product-${index}`}
//           className="text-sm font-semibold"
//           style={{ color: theme.accent }}
//         >
//           Product {index + 1}
//         </label>

//         {onRemove && (
//           <button
//             type="button"
//             onClick={onRemove}
//             className={`text-sm font-semibold text-brand hover:underline ${focus}`}
//           >
//             Remove ×
//           </button>
//         )}
//       </div>

//       {/* Product dropdown */}
//       <div ref={rootRef} className="relative min-w-0">
//         <button
//           ref={buttonRef}
//           id={`compare-product-${index}`}
//           type="button"
//           aria-expanded={open}
//           aria-controls={open ? menuId : undefined}
//           onClick={() => setOpen((value) => !value)}
//           className={`flex min-h-14 w-full min-w-0 items-center justify-between gap-3 border-0 bg-background px-4 py-3 text-left text-sm font-medium transition-colors ${
//             open
//               ? "rounded-t-xl rounded-b-none"
//               : "rounded-xl"
//           } ${focus}`}
//           style={{
//             color: open ? theme.accent : undefined,
//           }}
//         >
//           <span className="min-w-0 flex-1 truncate">
//             {item?.name ?? "Select an appliance"}
//           </span>

//           <svg
//             width="16"
//             height="16"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="currentColor"
//             strokeWidth="2"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             aria-hidden="true"
//             className={`shrink-0 transition-transform duration-200 ${
//               open ? "rotate-180" : ""
//             }`}
//           >
//             <path d="m6 9 6 6 6-6" />
//           </svg>
//         </button>

//         {open && (
//           <div
//             id={menuId}
//             className="absolute inset-x-0 top-full z-30 max-h-64 min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain rounded-b-xl bg-surface py-1 shadow-[var(--shadow)]"
//           >
//             {options.map((option) => {
//               const disabled =
//                 selected.includes(option.id) &&
//                 item?.id !== option.id;

//               return (
//                 <button
//                   key={option.id}
//                   type="button"
//                   disabled={disabled}
//                   onClick={() => {
//                     onChange(option.id);
//                     setOpen(false);
//                     buttonRef.current?.focus();
//                   }}
//                   className={`block w-full min-w-0 whitespace-normal break-words px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-40 ${focus} ${
//                     item?.id === option.id
//                       ? "bg-background"
//                       : "text-text-secondary"
//                   }`}
//                   style={{
//                     color:
//                       item?.id === option.id
//                         ? theme.accent
//                         : undefined,
//                   }}
//                 >
//                   {option.name}
//                 </button>
//               );
//             })}
//           </div>
//         )}
//       </div>

//       {/* Preview box and lightning share the same height */}
//       <div className="relative mt-5 flex flex-1">
//         <div
//           className="relative flex min-h-44 w-full min-w-0 items-center justify-center overflow-hidden rounded-2xl border-2 p-4 sm:p-5"
//           style={{
//             borderColor: theme.border,
//             background: `linear-gradient(135deg, ${theme.soft}, transparent 75%), #FAF7EF`,
//             boxShadow: `0 0 14px ${theme.glow}, inset 0 0 12px ${theme.glow}`,
//           }}
//         >
//           {item ? (
//             <div className="flex w-full min-w-0 flex-wrap items-center gap-4">
//               <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl bg-surface sm:w-24">
//                 {item.image ? (
//                   <Image
//                     src={item.image}
//                     alt={item.name}
//                     fill
//                     sizes="96px"
//                     className="object-contain p-2"
//                   />
//                 ) : (
//                   <span className="flex h-full items-center justify-center text-xs text-text-muted">
//                     No image
//                   </span>
//                 )}
//               </div>

//               <div className="min-w-0 flex-1">
//                 <h3 className="break-words font-bold text-foreground">
//                   {item.name}
//                 </h3>

//                 <p className="mt-1 text-sm text-text-secondary">
//                   {item.rating !== "Not rated" && (
//                     <span style={{ color: theme.accent }}>★ </span>
//                   )}
//                   {item.rating}
//                 </p>

//                 <p
//                   className="mt-1 text-lg font-bold"
//                   style={{ color: theme.accent }}
//                 >
//                   {item.price}
//                 </p>
//               </div>
//             </div>
//           ) : (
//             <p className="text-sm text-text-secondary">
//               Select a product
//             </p>
//           )}
//         </div>

//         {hasNext && nextTheme && (
//           <>
//             <VsDivider
//               leftColor={theme.accent}
//               rightColor={nextTheme.accent}
//               layout={layout}
//             />

//             <MobileVsDivider
//               leftColor={theme.accent}
//               rightColor={nextTheme.accent}
//               layout={layout}
//             />
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// export default function CompareAppliances({
//   categories,
// }: Props) {
//   const [category, setCategory] = useState("");
//   const [products, setProducts] = useState<Product[]>([]);
//   const [slots, setSlots] = useState<string[]>(["", ""]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(false);
//   const [retry, setRetry] = useState(0);

//   const activeCategory =
//     category || categories[0]?.slug || "";

//   useEffect(() => {
//     if (!activeCategory) return;

//     let cancelled = false;

//     async function loadProducts() {
//       setLoading(true);
//       setError(false);
//       setProducts([]);
//       setSlots(["", ""]);

//       try {
//         const first = await productsApi.list({
//           category: activeCategory,
//           page: 1,
//         });

//         const all = [...first.results];
//         let next = first.next;
//         let page = 2;

//         while (next && !cancelled) {
//           const result = await productsApi.list({
//             category: activeCategory,
//             page,
//           });

//           all.push(...result.results);
//           next = result.next;
//           page += 1;
//         }

//         if (!cancelled) {
//           const unique = Array.from(
//             new Map(
//               all.map((product) => [
//                 String(product.id),
//                 product,
//               ]),
//             ).values(),
//           );

//           setProducts(unique);
//         }
//       } catch {
//         if (!cancelled) setError(true);
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     }

//     void loadProducts();

//     return () => {
//       cancelled = true;
//     };
//   }, [activeCategory, retry]);

//   const items = useMemo(
//     () => products.map(normalize),
//     [products],
//   );

//   const selectedItems = slots.map((id) =>
//     items.find((item) => item.id === id),
//   );

//   const showTable =
//     selectedItems.filter(Boolean).length >= 2;

//   function updateSlot(index: number, id: string) {
//     setSlots((previous) =>
//       previous.map((value, i) =>
//         i === index ? id : value,
//       ),
//     );
//   }

//   return (
//     <section className="bg-background">
//       <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">

//         {/* Section heading */}
//         <div className="mb-6">
//           <p className="mb-1 text-sm font-semibold text-brand">
//             Find the Perfect Match
//           </p>

//           <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
//             Compare Appliances
//           </h2>

//           <p className="mt-2 text-sm text-text-secondary">
//             See the difference. Choose the best for your kitchen.
//           </p>
//         </div>

//         {/* Category tabs */}
//         {categories.length > 0 && (
//           <div
//             aria-label="Appliance categories"
//             className="mb-5 flex flex-wrap gap-2"
//           >
//             {categories.map((cat) => (
//               <button
//                 key={cat.id}
//                 type="button"
//                 aria-pressed={activeCategory === cat.slug}
//                 onClick={() => setCategory(cat.slug)}
//                 className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${focus} ${
//                   activeCategory === cat.slug
//                     ? "bg-brand text-white"
//                     : "bg-surface text-foreground hover:bg-surface-secondary"
//                 }`}
//               >
//                 {cat.name}
//               </button>
//             ))}
//           </div>
//         )}

//         {/* Comparison panel */}
//         <div className="rounded-3xl bg-surface p-4 shadow-[var(--shadow)] sm:p-6 lg:p-8">
//           <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
//             <p className="text-sm text-text-secondary">
//               Compare up to 3 products
//             </p>

//             <button
//               type="button"
//               disabled={
//                 slots.length >= 3 ||
//                 loading ||
//                 items.length < 3
//               }
//               onClick={() =>
//                 setSlots((previous) =>
//                   previous.length < 3
//                     ? [...previous, ""]
//                     : previous,
//                 )
//               }
//               className={`rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50 ${focus}`}
//             >
//               + Add Product
//             </button>
//           </div>

//           {!activeCategory ? (
//             <p className="text-text-secondary">
//               No categories available yet.
//             </p>
//           ) : loading ? (
//             <p role="status" className="py-8 text-text-secondary">
//               Loading appliances…
//             </p>
//           ) : error ? (
//             <div className="py-4">
//               <p role="alert" className="text-text-secondary">
//                 Could not load appliances.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => setRetry((value) => value + 1)}
//                 className={`mt-2 text-sm font-semibold text-brand ${focus}`}
//               >
//                 Try again
//               </button>
//             </div>
//           ) : !items.length ? (
//             <p className="py-4 text-text-secondary">
//               No products available in this category yet.
//             </p>
//           ) : (
//             <>
//               {/* 80px desktop gap; 64px mobile gap */}
//               <div
//                 className={`grid min-w-0 grid-cols-1 gap-x-20 gap-y-16 ${
//                   slots.length === 3
//                     ? "lg:grid-cols-3"
//                     : "md:grid-cols-2"
//                 }`}
//               >
//                 {selectedItems.map((item, index) => (
//                   <ProductSlot
//                     key={index}
//                     index={index}
//                     item={item}
//                     options={items}
//                     selected={slots}
//                     layout={slots.length === 3 ? "three" : "two"}
//                     hasNext={index < slots.length - 1}
//                     onChange={(id) => updateSlot(index, id)}
//                     onRemove={
//                       index === 2
//                         ? () =>
//                             setSlots((previous) =>
//                               previous.slice(0, 2),
//                             )
//                         : undefined
//                     }
//                   />
//                 ))}
//               </div>

//               {/* Comparison table */}
//               {showTable && (
//                 <div className="mt-6 overflow-hidden rounded-xl border border-border">
//                   <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
//                     <thead>
//                       <tr className="bg-background text-foreground">
//                         <th
//                           scope="col"
//                           className="w-[25%] p-2 sm:p-3"
//                         >
//                           Specs
//                         </th>

//                         {selectedItems.map((item, index) => (
//                           <th
//                             key={index}
//                             scope="col"
//                             className="break-words p-2 font-semibold sm:p-3"
//                             style={{
//                               color: battleThemes[index].accent,
//                             }}
//                           >
//                             {item?.name ?? `Product ${index + 1}`}
//                           </th>
//                         ))}
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {rows.map(({ label, field }) => (
//                         <tr
//                           key={field}
//                           className="border-t border-border"
//                         >
//                           <th
//                             scope="row"
//                             className="bg-background p-2 font-semibold text-foreground sm:p-3"
//                           >
//                             {label}
//                           </th>

//                           {selectedItems.map((item, index) => (
//                             <td
//                               key={index}
//                               className="break-words p-2 text-text-secondary sm:p-3"
//                             >
//                               {item?.[field] ?? missing}
//                             </td>
//                           ))}
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               )}

//               {/* Actions */}
//               <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
//                 <button
//                   type="button"
//                   onClick={() => setSlots(["", ""])}
//                   className={`rounded-full border border-brand px-5 py-2.5 text-sm font-semibold text-brand hover:bg-background ${focus}`}
//                 >
//                   ↻ Clear
//                 </button>

//                 <div className="flex flex-wrap gap-2">
//                   {selectedItems.map(
//                     (item, index) =>
//                       item && (
//                         <Link
//                           key={item.id}
//                           href={`/appliances/${encodeURIComponent(item.slug)}`}
//                           className={`rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover ${focus}`}
//                         >
//                           View product {index + 1} →
//                         </Link>
//                       ),
//                   )}
//                 </div>
//               </div>
//             </>
//           )}
//         </div>
//       </div>
//     </section>
//   );
// }

"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { productsApi } from "@/lib/api/catalog";
import type { Category, Product } from "@/types/api";

type Props = {
  categories: Category[];
};

type ProductFields = {
  id: number | string;
  name?: string;
  title?: string;
  slug: string;
  featured_image?: string | null;
  image?: string | null;
  price?: number | string | null;
  brand?: string | { name?: string } | null;
  average_rating?: number | string | null;
  capacity?: number | string | null;
  power?: number | string | null;
  wattage?: number | string | null;
  warranty?: number | string | null;
};

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

const missing = "—";

function display(value: unknown): string {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim() || missing
    : missing;
}

function normalize(product: Product) {
  const p = product as unknown as ProductFields;

  const price =
    p.price != null && p.price !== "" ? Number(p.price) : NaN;

  const rating = Number(p.average_rating);

  return {
    id: String(p.id),
    name: p.name || p.title || p.slug,
    slug: p.slug,
    image: p.featured_image || p.image || "",

    price: Number.isFinite(price)
      ? new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(price)
      : missing,

    brand: display(
      typeof p.brand === "object" ? p.brand?.name : p.brand
    ),

    rating:
      Number.isFinite(rating) && rating > 0 && rating <= 5
        ? rating.toFixed(1)
        : "Not rated",

    capacity: display(p.capacity),
    power: display(p.power ?? p.wattage),
    warranty: display(p.warranty),
  };
}

type Item = ReturnType<typeof normalize>;

const rows = [
  { label: "Brand", field: "brand" },
  { label: "Capacity", field: "capacity" },
  { label: "Power", field: "power" },
  { label: "Warranty", field: "warranty" },
  { label: "Price", field: "price" },
] as const;

const battleThemes = [
  {
    accent: "#E53935",
    glow: "rgba(229, 57, 53, 0.18)",
    soft: "rgba(229, 57, 53, 0.06)",
    border: "rgba(229, 57, 53, 0.45)",
  },
  {
    accent: "#268BFF",
    glow: "rgba(38, 139, 255, 0.18)",
    soft: "rgba(38, 139, 255, 0.06)",
    border: "rgba(38, 139, 255, 0.45)",
  },
  {
    accent: "#16A34A",
    glow: "rgba(22, 163, 74, 0.18)",
    soft: "rgba(22, 163, 74, 0.06)",
    border: "rgba(22, 163, 74, 0.45)",
  },
];

type Colors = {
  leftColor: string;
  rightColor: string;
};

type DividerProps = Colors & {
  layout: "two" | "three";
};

// Two-colour VS with diagonal lightning.
function VsMark({
  className,
  leftColor,
  rightColor,
}: Colors & { className: string }) {
  const boltId = useId();

  const s =
    "M88 98C78 89 61 92 62 102C63 113 87 109 86 122C85 136 65 136 55 128";

  const edge = `M89.5 99.4L${s.slice(1)}L53.4 126.8`;

  return (
    <svg
      viewBox="0 0 100 200"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={boltId}
          gradientUnits="userSpaceOnUse"
          x1="41"
          y1="96"
          x2="59"
          y2="104"
        >
          <stop offset="0.5" stopColor={leftColor} />
          <stop offset="0.5" stopColor={rightColor} />
        </linearGradient>
      </defs>

      {/* V */}
      <path
        d="M4 70H25L32 100L40 70H60L41 124H21Z"
        fill={leftColor}
        stroke="#111111"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* S */}
      <path
        d={edge}
        stroke="#111111"
        strokeWidth="18"
      />

      <path
        d={s}
        stroke={rightColor}
        strokeWidth="12"
      />

      {/* Lightning */}
      <path
        d="M95 3L68 57H74L52 100H57L7 197L39 119H34L55 76H50Z"
        fill={`url(#${boltId})`}
        stroke="#111111"
        strokeWidth="2"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function VsDivider({
  leftColor,
  rightColor,
  layout,
}: DividerProps) {
  const desktop = layout === "three" ? "lg:flex" : "md:flex";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 -right-20 z-10 hidden w-20 items-center justify-center ${desktop}`}
    >
      <VsMark
        className="h-24 w-12"
        leftColor={leftColor}
        rightColor={rightColor}
      />
    </div>
  );
}

function MobileVsDivider({
  leftColor,
  rightColor,
  layout,
}: DividerProps) {
  const desktop = layout === "three" ? "lg:hidden" : "md:hidden";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -bottom-20 left-0 z-10 flex h-16 w-full items-center justify-center ${desktop}`}
    >
      <VsMark
        className="h-16 w-8 shrink-0"
        leftColor={leftColor}
        rightColor={rightColor}
      />
    </div>
  );
}

type ProductSlotProps = {
  index: number;
  item?: Item;
  options: Item[];
  selected: string[];
  onChange: (id: string) => void;
  onRemove?: () => void;
  hasNext: boolean;
  layout: "two" | "three";
};

function ProductSlot({
  index,
  item,
  options,
  selected,
  onChange,
  onRemove,
  hasNext,
  layout,
}: ProductSlotProps) {
  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const menuId = `compare-menu-${index}`;
  const theme = battleThemes[index];
  const nextTheme = battleThemes[index + 1];

  useEffect(() => {
    if (!open) return;

    function outside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function escape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);

    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className="flex min-w-0 flex-col">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label
          htmlFor={`compare-product-${index}`}
          className="text-sm font-semibold"
          style={{ color: theme.accent }}
        >
          Product {index + 1}
        </label>

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className={`text-sm font-semibold text-brand hover:underline ${focus}`}
          >
            Remove ×
          </button>
        )}
      </div>

      {/* Product dropdown */}
      <div ref={rootRef} className="relative min-w-0">
        <button
          ref={buttonRef}
          id={`compare-product-${index}`}
          type="button"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((value) => !value)}
          className={`flex min-h-14 w-full min-w-0 items-center justify-between gap-3 border-0 bg-background px-4 py-3 text-left text-sm font-medium transition-colors ${
            open ? "rounded-t-xl rounded-b-none" : "rounded-xl"
          } ${focus}`}
          style={{
            color: open ? theme.accent : undefined,
          }}
        >
          <span className="min-w-0 flex-1 truncate">
            {item?.name ?? "Select an appliance"}
          </span>

          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {open && (
          <div
            id={menuId}
            className="absolute inset-x-0 top-full z-30 max-h-64 min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain rounded-b-xl bg-surface py-1 shadow-[var(--shadow)]"
          >
            {options.map((option) => {
              const disabled =
                selected.includes(option.id) &&
                item?.id !== option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(option.id);
                    setOpen(false);
                    buttonRef.current?.focus();
                  }}
                  className={`block w-full min-w-0 whitespace-normal break-words px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-40 ${focus} ${
                    item?.id === option.id
                      ? "bg-background"
                      : "text-text-secondary"
                  }`}
                  style={{
                    color:
                      item?.id === option.id
                        ? theme.accent
                        : undefined,
                  }}
                >
                  {option.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Product preview */}
      <div className="relative mt-5 flex flex-1">
        <div
          className="relative flex min-h-44 w-full min-w-0 items-center justify-center overflow-hidden rounded-2xl border-2 p-4 sm:p-5"
          style={{
            borderColor: theme.border,
            background: `linear-gradient(135deg, ${theme.soft}, transparent 75%), var(--surface)`,
            boxShadow: `0 0 14px ${theme.glow}, inset 0 0 12px ${theme.glow}`,
          }}
        >
          {item ? (
            <div className="flex w-full min-w-0 flex-wrap items-center gap-4">
              <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl bg-surface sm:w-24">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-contain p-2"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-xs text-text-muted">
                    No image
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="break-words font-bold text-foreground">
                  {item.name}
                </h3>

                <p className="mt-1 text-sm text-text-secondary">
                  {item.rating !== "Not rated" && (
                    <span style={{ color: theme.accent }}>★ </span>
                  )}
                  {item.rating}
                </p>

                <p
                  className="mt-1 text-lg font-bold"
                  style={{ color: theme.accent }}
                >
                  {item.price}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-text-secondary">
              Select a product
            </p>
          )}
        </div>

        {hasNext && nextTheme && (
          <>
            <VsDivider
              leftColor={theme.accent}
              rightColor={nextTheme.accent}
              layout={layout}
            />

            <MobileVsDivider
              leftColor={theme.accent}
              rightColor={nextTheme.accent}
              layout={layout}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function CompareAppliances({
  categories,
}: Props) {
  const [category, setCategory] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [slots, setSlots] = useState<string[]>(["", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  const activeCategory =
    category || categories[0]?.slug || "";

  useEffect(() => {
    if (!activeCategory) return;

    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setError(false);
      setProducts([]);
      setSlots(["", ""]);

      try {
        const first = await productsApi.list({
          category: activeCategory,
          page: 1,
        });

        const all = [...first.results];
        let next = first.next;
        let page = 2;

        while (next && !cancelled) {
          const result = await productsApi.list({
            category: activeCategory,
            page,
          });

          all.push(...result.results);
          next = result.next;
          page += 1;
        }

        if (!cancelled) {
          const unique = Array.from(
            new Map(
              all.map((product) => [
                String(product.id),
                product,
              ])
            ).values()
          );

          setProducts(unique);
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [activeCategory, retry]);

  const items = useMemo(
    () => products.map(normalize),
    [products]
  );

  const selectedItems = slots.map((id) =>
    items.find((item) => item.id === id)
  );

  const showTable =
    selectedItems.filter(Boolean).length >= 2;

  function updateSlot(index: number, id: string) {
    setSlots((previous) =>
      previous.map((value, i) =>
        i === index ? id : value
      )
    );
  }

  return (
    <section
      aria-labelledby="compare-appliances-heading"
      className="bg-background"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="mb-6">
          <h2
            id="compare-appliances-heading"
            className="text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl"
          >
            <span className="text-brand">Compare</span>{" "}
            Appliances
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-text-secondary sm:text-base">
            See the difference. Choose the best for your kitchen.
          </p>
        </div>

        {/* Category tabs */}
        {categories.length > 0 && (
          <div
            role="group"
            aria-label="Appliance categories"
            className="mb-5 flex flex-wrap gap-2"
          >
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={activeCategory === cat.slug}
                onClick={() => setCategory(cat.slug)}
                className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${focus} ${
                  activeCategory === cat.slug
                    ? "bg-brand text-white"
                    : "bg-surface text-foreground hover:bg-surface-secondary"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Comparison panel */}
        <div className="rounded-3xl bg-surface p-4 shadow-[var(--shadow)] sm:p-6 lg:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-text-secondary">
              Compare up to 3 products
            </p>

            <button
              type="button"
              disabled={
                slots.length >= 3 ||
                loading ||
                items.length < 3
              }
              onClick={() =>
                setSlots((previous) =>
                  previous.length < 3
                    ? [...previous, ""]
                    : previous
                )
              }
              className={`rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50 ${focus}`}
            >
              + Add Product
            </button>
          </div>

          {!activeCategory ? (
            <p className="text-text-secondary">
              No categories available yet.
            </p>
          ) : loading ? (
            <p role="status" className="py-8 text-text-secondary">
              Loading appliances…
            </p>
          ) : error ? (
            <div className="py-4">
              <p role="alert" className="text-text-secondary">
                Could not load appliances.
              </p>

              <button
                type="button"
                onClick={() => setRetry((value) => value + 1)}
                className={`mt-2 text-sm font-semibold text-brand ${focus}`}
              >
                Try again
              </button>
            </div>
          ) : !items.length ? (
            <p className="py-4 text-text-secondary">
              No products available in this category yet.
            </p>
          ) : (
            <>
              {/* 80px desktop gap; 64px mobile gap */}
              <div
                className={`grid min-w-0 grid-cols-1 gap-x-20 gap-y-16 ${
                  slots.length === 3
                    ? "lg:grid-cols-3"
                    : "md:grid-cols-2"
                }`}
              >
                {selectedItems.map((item, index) => (
                  <ProductSlot
                    key={index}
                    index={index}
                    item={item}
                    options={items}
                    selected={slots}
                    layout={slots.length === 3 ? "three" : "two"}
                    hasNext={index < slots.length - 1}
                    onChange={(id) => updateSlot(index, id)}
                    onRemove={
                      index === 2
                        ? () =>
                            setSlots((previous) =>
                              previous.slice(0, 2)
                            )
                        : undefined
                    }
                  />
                ))}
              </div>

              {/* Comparison table */}
              {showTable && (
                <div className="mt-6 overflow-hidden rounded-xl border border-border">
                  <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-background text-foreground">
                        <th
                          scope="col"
                          className="w-[25%] p-2 sm:p-3"
                        >
                          Specs
                        </th>

                        {selectedItems.map((item, index) => (
                          <th
                            key={index}
                            scope="col"
                            className="break-words p-2 font-semibold sm:p-3"
                            style={{
                              color: battleThemes[index].accent,
                            }}
                          >
                            {item?.name ?? `Product ${index + 1}`}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {rows.map(({ label, field }) => (
                        <tr
                          key={field}
                          className="border-t border-border"
                        >
                          <th
                            scope="row"
                            className="bg-background p-2 font-semibold text-foreground sm:p-3"
                          >
                            {label}
                          </th>

                          {selectedItems.map((item, index) => (
                            <td
                              key={index}
                              className="break-words p-2 text-text-secondary sm:p-3"
                            >
                              {item?.[field] ?? missing}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Actions */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSlots(["", ""])}
                  className={`rounded-full border border-brand px-5 py-2.5 text-sm font-semibold text-brand hover:bg-background ${focus}`}
                >
                  ↻ Clear
                </button>

                <div className="flex flex-wrap gap-2">
                  {selectedItems.map(
                    (item, index) =>
                      item && (
                        <Link
                          key={item.id}
                          href={`/appliances/${encodeURIComponent(item.slug)}`}
                          className={`rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover ${focus}`}
                        >
                          View product {index + 1} →
                        </Link>
                      )
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}