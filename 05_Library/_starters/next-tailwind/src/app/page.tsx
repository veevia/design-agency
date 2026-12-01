"use client";

import { useState } from "react";
import sample from "./sample-items.json";

export default function Home() {
  const [filter, setFilter] = useState("All items");
  const items = sample.items.filter((item) => filter === "All items" || item.state === filter);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6 sm:py-16">
      <header className="space-y-2">
        <p className="text-sm font-semibold">Synthetic example</p>
        <h1 className="text-3xl font-semibold">Sample tray</h1>
        <p>Find the items that need another look. Nothing here is live.</p>
      </header>
      <label className="flex flex-col items-start gap-2 font-medium">
        Review state
        <select className="rounded border bg-background p-2 text-foreground"
          value={filter} onChange={(event) => setFilter(event.target.value)}>
          {["All items", "Ready", "Needs review", "Released"].map((state) => (
            <option key={state}>{state}</option>
          ))}
        </select>
      </label>
      <p role="status">{items.length} {items.length === 1 ? "item" : "items"} shown</p>
      {items.length ? (
        <ul className="divide-y rounded border">
          {items.map((item) => (
            <li className="flex flex-wrap justify-between gap-2 p-4" key={item.id}>
              <span className="font-semibold">{item.label}</span>
              <span>{item.state}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-3 rounded border p-4">
          <p>No items have this review state.</p>
          <button className="rounded border px-3 py-2" onClick={() => setFilter("All items")}>
            Show all items
          </button>
        </div>
      )}
    </main>
  );
}
