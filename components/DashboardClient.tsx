"use client";

import { useMemo, useState } from "react";
import { defaultProjects } from "@/data/templates";
import { DiagramRequest, GenerationResult } from "@/types/project";
import { STORAGE_KEY } from "@/lib/storage";

const emptyProject: DiagramRequest = {
  projectName: "New Engineering Project",
  clientName: "Client Name",
  category: "distribution_panel",
  supplyVoltage: "400/230 VAC",
  phase: "three",
  generatorAvailable: true,
  utilityAvailable: true,
  solarAvailable: false,
  batteryAvailable: false,
  loads: [{ name: "Main Feeder", quantity: 1, rating: "100 A" }],
  controlNarrative: "Describe the control narrative, transfer logic, protections, and alarms."
};

export default function DashboardClient() {
  const [activeTab, setActiveTab] = useState<"designer" | "library" | "tools" | "deployment">("designer");
  const [project, setProject] = useState<DiagramRequest>(defaultProjects[1]);
  const [library, setLibrary] = useState<DiagramRequest[]>(defaultProjects);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [cableResult, setCableResult] = useState<Record<string, unknown> | null>(null);
  const [resistorResult, setResistorResult] = useState<Record<string, unknown> | null>(null);
  const [solarResult, setSolarResult] = useState<Record<string, unknown> | null>(null);
  const [savingMsg, setSavingMsg] = useState("");

  function persist(next: DiagramRequest[]) {
    setLibrary(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  }

  async function generate() {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(project)
    });
    setResult(await response.json());
  }

  function saveProject() {
    const next = [project, ...library.filter((item) => item.projectName !== project.projectName)];
    persist(next);
    setSavingMsg("Project saved in local browser library. For production persistence, wire CRUD to Supabase.");
    setTimeout(() => setSavingMsg(""), 2500);
  }

  function logout() { fetch("/api/logout", { method: "POST" }).then(() => window.location.assign("/login")); }

  async function runCableTool() {
    const response = await fetch("/api/tools/cable", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current: 140, length: 42, voltage: 400, phase: "three", copper: true, allowableVoltageDropPercent: 3 })
    });
    setCableResult(await response.json());
  }

  async function runResistorTool() {
    const response = await fetch("/api/tools/resistor", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bands: ["brown", "black", "red", "gold"] })
    });
    setResistorResult(await response.json());
  }

  async function runSolarTool() {
    const response = await fetch("/api/tools/solar", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dailyLoadKwh: 280, pvKw: 90, batteryKwh: 225, utilityAvailable: true, generatorAvailable: true })
    });
    setSolarResult(await response.json());
  }

  const loadText = useMemo(() => project.loads.map((load) => `${load.quantity} × ${load.name} (${load.rating})`).join(", "), [project.loads]);

  return (
    <main className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand-panel">
          <div className="brand-badge large">iCOOL</div>
          <div>
            <h1>Engineering Suite</h1>
            <p>Panels • Control • Solar • Tools</p>
          </div>
        </div>
        <nav className="nav-stack">
          {[
            ["designer", "Designer"],
            ["library", "Project Library"],
            ["tools", "Engineering Tools"],
            ["deployment", "GitHub + Vercel"]
          ].map(([key, label]) => (
            <button key={key} className={activeTab === key ? "nav-button active" : "nav-button"} onClick={() => setActiveTab(key as typeof activeTab)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer"><button className="ghost-button" onClick={logout}>Logout</button></div>
      </aside>

      <section className="content-shell">
        <header className="topbar">
          <div>
            <h2>{activeTab === "designer" ? "Panel & Diagram Designer" : activeTab === "library" ? "Saved Projects" : activeTab === "tools" ? "Electrical Utilities" : "Deployment Guide"}</h2>
            <p>{activeTab === "designer" ? "Build concept-level execution packages with SLD and control SVG output." : activeTab === "library" ? "Save reusable templates and bring them back later." : activeTab === "tools" ? "Quick engineering utilities inside the same app." : "Production-ready notes for GitHub, Vercel, auth, and persistence."}</p>
          </div>
          <div className="topbar-chip">Professional starter scaffold</div>
        </header>

        {activeTab === "designer" ? (
          <div className="grid-two">
            <section className="card">
              <h3>Project Input</h3>
              <label>Project name</label>
              <input value={project.projectName} onChange={(e) => setProject({ ...project, projectName: e.target.value })} />
              <label>Client name</label>
              <input value={project.clientName} onChange={(e) => setProject({ ...project, clientName: e.target.value })} />
              <label>Category</label>
              <select value={project.category} onChange={(e) => setProject({ ...project, category: e.target.value as DiagramRequest["category"] })}>
                <option value="pump_control">Pump control panel</option>
                <option value="motor_starter">Motor starter / control</option>
                <option value="ats_changeover">ATS / changeover</option>
                <option value="solar_hybrid">Solar hybrid integrated panel</option>
                <option value="distribution_panel">Distribution panel</option>
              </select>
              <div className="grid-mini">
                <div>
                  <label>Supply voltage</label>
                  <input value={project.supplyVoltage} onChange={(e) => setProject({ ...project, supplyVoltage: e.target.value })} />
                </div>
                <div>
                  <label>Phase</label>
                  <select value={project.phase} onChange={(e) => setProject({ ...project, phase: e.target.value as "single" | "three" })}>
                    <option value="single">Single phase</option>
                    <option value="three">Three phase</option>
                  </select>
                </div>
              </div>

              <div className="toggle-grid">
                {[
                  ["utilityAvailable", "Utility source"],
                  ["generatorAvailable", "Generator source"],
                  ["solarAvailable", "Solar source"],
                  ["batteryAvailable", "Battery source"]
                ].map(([key, label]) => (
                  <label className="toggle-card" key={key}>
                    <input type="checkbox" checked={Boolean(project[key as keyof DiagramRequest])} onChange={(e) => setProject({ ...project, [key]: e.target.checked } as DiagramRequest)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <label>Control narrative</label>
              <textarea value={project.controlNarrative} onChange={(e) => setProject({ ...project, controlNarrative: e.target.value })} rows={5} />
              <label>Loads summary</label>
              <textarea value={loadText} onChange={(e) => setProject({ ...project, loads: e.target.value.split(",").map((item) => item.trim()).filter(Boolean).map((text) => ({ name: text, quantity: 1, rating: "TBD" })) })} rows={4} />

              <div className="button-row">
                <button className="primary-button" onClick={generate}>Generate package</button>
                <button className="secondary-button" onClick={saveProject}>Save template</button>
                <button className="ghost-button" onClick={() => setProject(emptyProject)}>New blank</button>
              </div>
              {savingMsg ? <div className="success-box">{savingMsg}</div> : null}
            </section>

            <section className="card">
              <h3>Results</h3>
              {!result ? <div className="placeholder-box">Generate a package to see the single-line SVG, control SVG, bill of materials, and engineering notes.</div> : (
                <>
                  <div className="result-group"><h4>Engineering summary</h4><ul>{result.summary.map((item) => <li key={item}>{item}</li>)}</ul></div>
                  <div className="svg-panel" dangerouslySetInnerHTML={{ __html: result.singleLineSvg }} />
                  <div className="svg-panel" dangerouslySetInnerHTML={{ __html: result.controlSvg }} />
                  <div className="result-grid">
                    <div><h4>BOM</h4><ul>{result.billOfMaterials.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    <div><h4>Notes</h4><ul>{result.notes.map((item) => <li key={item}>{item}</li>)}</ul></div>
                  </div>
                  {result.warnings.length > 0 ? <div className="warning-box"><h4>Warnings</h4><ul>{result.warnings.map((item) => <li key={item}>{item}</li>)}</ul></div> : null}
                </>
              )}
            </section>
          </div>
        ) : null}

        {activeTab === "library" ? (
          <section className="card">
            <h3>Reusable project library</h3>
            <div className="library-grid">
              {library.map((item) => (
                <button key={`${item.projectName}-${item.category}`} className="library-card" onClick={() => { setProject(item); setActiveTab("designer"); }}>
                  <strong>{item.projectName}</strong>
                  <span>{item.clientName}</span>
                  <span>{item.category.replace(/_/g, " ")}</span>
                  <small>{item.supplyVoltage}</small>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {activeTab === "tools" ? (
          <div className="grid-three">
            <section className="card">
              <h3>Cable sizing</h3>
              <p>Runs a built-in ampacity and voltage-drop check for a practical recommended conductor size.</p>
              <button className="primary-button" onClick={runCableTool}>Run demo calculation</button>
              {cableResult ? <pre className="code-block">{JSON.stringify(cableResult, null, 2)}</pre> : null}
            </section>
            <section className="card">
              <h3>Resistor reader</h3>
              <p>Decodes 4-band, 5-band, and 6-band resistor colour values.</p>
              <button className="primary-button" onClick={runResistorTool}>Decode demo resistor</button>
              {resistorResult ? <pre className="code-block">{JSON.stringify(resistorResult, null, 2)}</pre> : null}
            </section>
            <section className="card">
              <h3>Solar hybrid quick summary</h3>
              <p>Gives rough daily PV energy, storage autonomy, and a first-pass hybrid architecture outline.</p>
              <button className="primary-button" onClick={runSolarTool}>Run demo summary</button>
              {solarResult ? <pre className="code-block">{JSON.stringify(solarResult, null, 2)}</pre> : null}
            </section>
          </div>
        ) : null}

        {activeTab === "deployment" ? (
          <section className="card">
            <h3>Recommended production path</h3>
            <ol className="ordered-list">
              <li>Push this repo to GitHub.</li>
              <li>Import the repo into Vercel and configure environment variables.</li>
              <li>Replace the demo cookie login with Auth.js or Supabase Auth.</li>
              <li>Move local project storage from browser localStorage to Postgres tables with Row Level Security.</li>
              <li>Add audit logs, roles, and PDF export.</li>
            </ol>
            <div className="result-grid">
              <div>
                <h4>Environment variables</h4>
                <ul>
                  <li>ADMIN_USERNAME</li><li>ADMIN_PASSWORD</li><li>AUTH_SECRET</li>
                  <li>NEXT_PUBLIC_SUPABASE_URL</li><li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li><li>SUPABASE_SERVICE_ROLE_KEY</li>
                </ul>
              </div>
              <div>
                <h4>Production modules to add next</h4>
                <ul>
                  <li>Project CRUD with database persistence</li>
                  <li>User roles: admin, engineer, viewer</li>
                  <li>PDF export with company branding</li>
                  <li>IEC cable tables and protection coordination library</li>
                  <li>Editable symbol library for SVG / DXF output</li>
                </ul>
              </div>
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}
