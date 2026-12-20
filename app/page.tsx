"use client";

import { useState } from "react";

const HOURS = 720;
const UTILIZATION = 0.7;

const rates = {
  small: { price: 4, capacity: 100 },
  medium: { price: 8, capacity: 200 },
  large: { price: 16, capacity: 400 },
  paas: { price: 6, capacity: 150 },
};

const rupees = (value: number) =>
  "₹" + value.toLocaleString("en-IN", { maximumFractionDigits: 2 });

function instances(rps: number, capacity: number) {
  return Math.max(1, Math.ceil(rps / (capacity * UTILIZATION)));
}

export default function Home() {
  const [users, setUsers] = useState(100);
  const [traffic, setTraffic] = useState(100);
  const [storage, setStorage] = useState(50);
  const [transfer, setTransfer] = useState(20);
  const [osControl, setOsControl] = useState(false);
  const [campusData, setCampusData] = useState(false);
  const [calculated, setCalculated] = useState(false);
  const [scenarioName, setScenarioName] = useState("My Cloud Workload");
const [saveMessage, setSaveMessage] = useState("");
const [saving, setSaving] = useState(false);

async function saveScenario() {
  setSaving(true);
  setSaveMessage("Saving...");

  try {
    const response = await fetch("/api/scenarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: scenarioName,
        users,
        traffic,
        storage,
        transfer,
        osControl,
        campusData,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to save scenario");
    }

    setSaveMessage(`Saved successfully! Scenario ID: ${result.id}`);
  } catch (error) {
    setSaveMessage(
      error instanceof Error ? error.message : "Save failed"
    );
  } finally {
    setSaving(false);
  }
}

  const trafficCurve = Array.from({ length: 24 }, (_, hour) => {
    const factor =
      hour >= 9 && hour <= 18
        ? 1 + 0.6 * Math.sin(((hour - 9) / 9) * Math.PI)
        : 0.35;

    return Math.round(traffic * factor);
  });

  const recommendation = osControl
    ? "IaaS"
    : users > 500 && traffic < 100
      ? "SaaS"
      : "PaaS";

  const deployment = campusData ? "Hybrid / Private Cloud" : "Public Cloud";

  const storageCost = storage * 2;
  const transferCost = transfer * 5;
  const extraCost = storageCost + transferCost;

  const calculateCompute = (capacity: number, price: number) =>
    trafficCurve.reduce(
      (sum, rps) => sum + instances(rps, capacity) * price * 30,
      0
    );

  const costs = [
    {
      name: "On-demand IaaS",
      compute: calculateCompute(rates.small.capacity, rates.small.price),
      extra: extraCost,
    },
    {
      name: "Reserved IaaS",
      compute:
        instances(Math.max(...trafficCurve), rates.small.capacity) *
        rates.small.price *
        HOURS *
        0.6,
      extra: extraCost,
    },
    {
      name: "PaaS",
      compute: calculateCompute(rates.paas.capacity, rates.paas.price),
      extra: extraCost,
    },
    {
      name: "SaaS",
      compute: users * 150,
      extra: 0,
    },
    {
      name: "On-premise",
      compute:
        instances(Math.max(...trafficCurve), rates.large.capacity) *
          (240000 / 36 + 3000),
      extra: extraCost,
    },
  ];

  const scaling = trafficCurve.map((rps) =>
    instances(rps, rates.small.capacity)
  );

  const peakInstances = Math.max(...scaling);
  const fixedHours = peakInstances * 24;
  const scaledHours = scaling.reduce((a, b) => a + b, 0);

  const waste = ((fixedHours - scaledHours) / fixedHours) * 100;

  const savings = (fixedHours - scaledHours) * 30 * rates.small.price;

  const breaches = scaling
    .map((needed, hour) => {
      const available = hour === 0 ? scaling[0] : scaling[hour - 1];
      return available < needed ? hour : -1;
    })
    .filter((hour) => hour !== -1);

  const inputStyle =
    "w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900";

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-indigo-950 px-6 py-8 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-4xl font-bold">☁️ CloudWise</h1>
          <p className="mt-2 text-indigo-200">
            Smart Cloud Service & Cost Advisor
          </p>
          <p className="mt-2 text-sm text-indigo-300">
            ABES Cloud Hackathon 2026 | Shashank Gangwar
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 p-5">
        <section className="rounded-2xl bg-white p-6 shadow">
          <h2 className="mb-5 text-2xl font-bold">
            1. Enter Your Cloud Workload
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <label>
              Number of Users
              <input
                className={inputStyle}
                type="number"
                min="1"
                value={users}
                onChange={(e) =>
                  setUsers(Math.max(1, Number(e.target.value)))
                }
              />
            </label>

            <label>
              Base Requests per Second
              <input
                className={inputStyle}
                type="number"
                min="0"
                value={traffic}
                onChange={(e) =>
                  setTraffic(Math.max(0, Number(e.target.value)))
                }
              />
            </label>

            <label>
              Storage Required (GB)
              <input
                className={inputStyle}
                type="number"
                min="0"
                value={storage}
                onChange={(e) =>
                  setStorage(Math.max(0, Number(e.target.value)))
                }
              />
            </label>

            <label>
              Monthly Data Transfer Out (GB)
              <input
                className={inputStyle}
                type="number"
                min="0"
                value={transfer}
                onChange={(e) =>
                  setTransfer(Math.max(0, Number(e.target.value)))
                }
              />
            </label>
          </div>

          <div className="mt-5 space-y-3">
            <label className="flex gap-3">
              <input
                type="checkbox"
                checked={osControl}
                onChange={(e) => setOsControl(e.target.checked)}
              />
              I need operating system-level control
            </label>

            <label className="flex gap-3">
              <input
                type="checkbox"
                checked={campusData}
                onChange={(e) => setCampusData(e.target.checked)}
              />
              My data must remain on campus
            </label>
          </div>

          <button
            onClick={() => setCalculated(true)}
            className="mt-6 rounded-xl bg-indigo-700 px-8 py-3 font-semibold text-white hover:bg-indigo-800"
          >
            Analyze My Workload
          </button>
          <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-5">
  <h3 className="mb-3 text-lg font-bold text-green-900">
    Save Cloud Scenario
  </h3>

  <input
    type="text"
    value={scenarioName}
    onChange={(e) => setScenarioName(e.target.value)}
    placeholder="Enter scenario name"
    maxLength={100}
    className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900"
  />

  <button
    type="button"
    onClick={saveScenario}
    disabled={saving || !scenarioName.trim()}
    className="mt-3 rounded-lg bg-green-700 px-6 py-3 text-white disabled:opacity-50"
  >
    {saving ? "Saving..." : "Save Scenario"}
  </button>

  {saveMessage && (
    <p className="mt-3 text-sm text-slate-800" role="status">
      {saveMessage}
    </p>
  )}
</div>
        </section>

        {calculated && (
          <>
            <section className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl bg-indigo-700 p-6 text-white shadow">
                <h2 className="text-xl font-bold">
                  Recommended Service Model
                </h2>
                <p className="mt-4 text-4xl font-bold">{recommendation}</p>
                <p className="mt-3 text-indigo-100">
                  {osControl
                    ? "IaaS provides operating system and VM-level control."
                    : recommendation === "SaaS"
                      ? "SaaS offers a subscription-based managed application."
                      : "PaaS simplifies deployment without managing servers."}
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-700 p-6 text-white shadow">
                <h2 className="text-xl font-bold">
                  Recommended Deployment Model
                </h2>
                <p className="mt-4 text-3xl font-bold">{deployment}</p>
                <p className="mt-3 text-emerald-100">
                  {campusData
                    ? "Campus data restrictions require local infrastructure or a hybrid arrangement."
                    : "Public cloud offers shared infrastructure and elastic capacity."}
                </p>
              </div>
            </section>

            <section className="rounded-2xl bg-white p-6 shadow">
              <h2 className="mb-5 text-2xl font-bold">
                2. Monthly Cloud Cost Comparison
              </h2>

              <p className="mb-4 text-slate-600">
                Fictional ABES Cloud rates | 30-day month
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead className="bg-indigo-100">
                    <tr>
                      <th className="p-3">Cloud Option</th>
                      <th className="p-3">Compute</th>
                      <th className="p-3">Storage + Transfer</th>
                      <th className="p-3">Monthly Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {costs.map((cost) => (
                      <tr key={cost.name} className="border-b">
                        <td className="p-3 font-medium">{cost.name}</td>
                        <td className="p-3">{rupees(cost.compute)}</td>
                        <td className="p-3">{rupees(cost.extra)}</td>
                        <td className="p-3 font-bold text-indigo-700">
                          {rupees(cost.compute + cost.extra)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-2xl bg-white p-6 shadow">
              <h2 className="mb-5 text-2xl font-bold">
                3. 24-Hour Elasticity Simulator
              </h2>

              <p className="mb-5 text-slate-600">
                Target utilization: 70% | Minimum instances: 1
              </p>

              <div className="flex h-64 items-end gap-1 overflow-x-auto border-b border-slate-300 pb-2">
                {scaling.map((count, hour) => (
                  <div
                    key={hour}
                    className="flex h-full min-w-6 flex-1 flex-col items-center justify-end"
                    title={`Hour ${hour}: ${count} instances`}
                  >
                    <div
                      className="w-full rounded-t bg-indigo-600"
                      style={{
                        height: `${(count / peakInstances) * 90}%`,
                      }}
                    />
                    <span className="mt-2 text-xs">{hour}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <div className="rounded-xl bg-slate-100 p-5">
                  <p className="text-sm">Peak Instances</p>
                  <p className="text-3xl font-bold">{peakInstances}</p>
                </div>

                <div className="rounded-xl bg-slate-100 p-5">
                  <p className="text-sm">Over-Provisioning Waste</p>
                  <p className="text-3xl font-bold">
                    {waste.toFixed(1)}%
                  </p>
                </div>

                <div className="rounded-xl bg-slate-100 p-5">
                  <p className="text-sm">Monthly Scaling Savings</p>
                  <p className="text-3xl font-bold">{rupees(savings)}</p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-amber-50 p-5">
                <h3 className="font-bold text-amber-900">
                  SLA Breach Hours (1-hour scale-up delay)
                </h3>
                <p className="mt-2 text-amber-800">
                  {breaches.length
                    ? breaches.join(", ")
                    : "No SLA breach hours detected."}
                </p>
              </div>
            </section>
          </>
        )}

        <footer className="pb-6 text-center text-sm text-slate-500">
          CloudWise | Problem 2 | Roll No. 2500320101054
        </footer>
      </div>
    </main>

  );
}