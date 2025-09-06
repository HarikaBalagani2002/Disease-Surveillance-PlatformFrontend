import React, { useEffect, useState, useMemo } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  Tooltip, CartesianGrid, BarChart, Bar, Legend
} from 'recharts';

export default function AdminMetrics(){
  const [trend, setTrend] = useState([]);
  const [byDisease, setByDisease] = useState([]);
  const [bySource, setBySource] = useState([]);
  const [summary, setSummary] = useState({});

  useEffect(() => {
    fetch('/api/metrics/ingestion/trend?days=30').then(r=>r.json()).then(setTrend);
    fetch('/api/metrics/articles/by-disease').then(r=>r.json()).then(setByDisease);
    fetch('/api/metrics/articles/by-source').then(r=>r.json()).then(setBySource);
    fetch('/api/metrics/ingestion/summary').then(r=>r.json()).then(setSummary);
  }, []);

  const diseaseData = useMemo(
    () => byDisease.map(d => ({ name: d.name, count: Number(d.count) })),
    [byDisease]
  );
  const sourceData = useMemo(
    () => bySource.map(d => ({ name: d.name, count: Number(d.count) })),
    [bySource]
  );

  return (
    <div className="admin-metrics container" style={{display:'grid', gap:'20px'}}>
      <h1>Content Metrics</h1>

      <div className="kpis" style={{display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px'}}>
        <div className="kpi card">Ingested today: <strong>{summary.ingestedToday ?? 0}</strong></div>
        <div className="kpi card">Review backlog: <strong>{summary.backlogToReview ?? 0}</strong></div>
        <div className="kpi card">Auto‑published today: <strong>{summary.autoPublished ?? 0}</strong></div>
      </div>

      <div className="card" style={{height:320, padding:'10px'}}>
        <h3 style={{margin:'0 0 8px'}}>Ingested (last 30 days)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="d" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="ingested" stroke="#0F9D91" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid-2" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px'}}>
        <div className="card" style={{height:320, padding:'10px'}}>
          <h3 style={{margin:'0 0 8px'}}>Articles by disease</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={diseaseData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#8D6E00" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{height:320, padding:'10px'}}>
          <h3 style={{margin:'0 0 8px'}}>Articles by source</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sourceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#0F9D91" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
