'use client';

import { useState } from 'react';
import { Panel } from './Bits';
import { Spinner, EmptyState, Alert } from '../ui/Bits';
import ImageUpload from '../ui/ImageUpload';
import useFetch from '@/lib/useFetch';
import api, { apiError } from '@/lib/api';

// Generic CRUD manager for a content collection — powers committee, gallery,
// timeline, batches, etc. Configure with a `fields` schema.
//   fields: [{ name, label, type: 'text'|'textarea'|'number'|'select'|'image'|'checkbox', options?, full? }]
// Read/write a possibly-nested field by dot-path (e.g. 'representative.name'),
// so managers can edit nested objects like a batch's representative.
const getVal = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const setVal = (obj, path, value) => {
  const keys = path.split('.');
  const next = Array.isArray(obj) ? [...obj] : { ...obj };
  let cur = next;
  for (let i = 0; i < keys.length - 1; i += 1) {
    cur[keys[i]] = { ...(cur[keys[i]] || {}) };
    cur = cur[keys[i]];
  }
  cur[keys[keys.length - 1]] = value;
  return next;
};

export default function CollectionManager({
  title, endpoint, fields, blank, renderItem, idKey = '_id', addLabel = 'যোগ করুন',
}) {
  const { data, loading, refetch } = useFetch(endpoint);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [state, setState] = useState({ saving: false, msg: '', error: '' });
  const items = data || [];

  const reset = () => { setForm(blank); setEditingId(null); };

  const submit = async (e) => {
    e.preventDefault();
    setState({ saving: true, msg: '', error: '' });
    try {
      let payload = { ...form };
      fields.forEach((f) => {
        if (f.type === 'number') {
          const v = getVal(payload, f.name);
          if (v !== '' && v != null) payload = setVal(payload, f.name, Number(v));
        }
      });
      if (editingId) await api.put(`${endpoint}/${editingId}`, payload);
      else await api.post(endpoint, payload);
      setState({ saving: false, msg: editingId ? 'হালনাগাদ হয়েছে' : 'যোগ করা হয়েছে', error: '' });
      reset();
      refetch();
    } catch (err) {
      setState({ saving: false, msg: '', error: apiError(err) });
    }
  };

  const edit = (item) => {
    let f = { ...blank };
    fields.forEach((fl) => { f = setVal(f, fl.name, getVal(item, fl.name) ?? getVal(blank, fl.name)); });
    setForm(f);
    setEditingId(item[idKey]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('আপনি কি নিশ্চিতভাবে মুছে ফেলতে চান?')) return;
    await api.delete(`${endpoint}/${id}`);
    if (editingId === id) reset();
    refetch();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title={editingId ? 'সম্পাদনা করুন' : `নতুন ${title}`}>
        <form onSubmit={submit} className="space-y-4">
          {state.msg && <Alert tone="forest">{state.msg}</Alert>}
          {state.error && <Alert tone="red">{state.error}</Alert>}
          <div className="grid grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.name} className={f.full || f.type === 'textarea' || f.type === 'image' ? 'col-span-2' : ''}>
                {f.type !== 'checkbox' && <label className="field-label">{f.label}</label>}
                {f.type === 'textarea' ? (
                  <textarea className="field min-h-[90px]" value={getVal(form, f.name) ?? ''} onChange={(e) => setForm(setVal(form, f.name, e.target.value))} required={f.required} />
                ) : f.type === 'select' ? (
                  <select className="field" value={getVal(form, f.name) ?? ''} onChange={(e) => setForm(setVal(form, f.name, e.target.value))}>
                    {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : f.type === 'image' ? (
                  <ImageUpload value={getVal(form, f.name)} onChange={(url) => setForm(setVal(form, f.name, url))} shape={f.shape || 'square'} />
                ) : f.type === 'imagetext' ? (
                  <div className="space-y-2">
                    <ImageUpload value={getVal(form, f.name)} onChange={(url) => setForm(setVal(form, f.name, url))} label="ছবি আপলোড" />
                    <input className="field" value={getVal(form, f.name) ?? ''} onChange={(e) => setForm(setVal(form, f.name, e.target.value))} placeholder="অথবা URL পেস্ট করুন (যেমন YouTube লিংক)" />
                  </div>
                ) : f.type === 'checkbox' ? (
                  <label className="flex items-center gap-2 px-1 pt-6 text-sm text-ink-soft">
                    <input type="checkbox" checked={!!getVal(form, f.name)} onChange={(e) => setForm(setVal(form, f.name, e.target.checked))} /> {f.label}
                  </label>
                ) : (
                  <input className="field" type={f.type === 'number' ? 'number' : 'text'} value={getVal(form, f.name) ?? ''} onChange={(e) => setForm(setVal(form, f.name, e.target.value))} required={f.required} placeholder={f.placeholder} />
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button className="btn btn-md btn-primary flex-1" disabled={state.saving}>
              {state.saving ? <Spinner className="border-white/40 border-t-white" /> : editingId ? 'হালনাগাদ করুন' : addLabel}
            </button>
            {editingId && <button type="button" onClick={reset} className="btn btn-md btn-ghost">বাতিল</button>}
          </div>
        </form>
      </Panel>

      <Panel title={`তালিকা (${items.length})`}>
        {loading ? <Spinner /> : !items.length ? <EmptyState title="কোনো তথ্য নেই" /> : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item[idKey]} className="flex items-center justify-between gap-3 rounded-2xl border border-hairline p-3">
                <div className="min-w-0 flex-1">{renderItem(item)}</div>
                <div className="flex shrink-0 gap-1.5">
                  <button onClick={() => edit(item)} className="rounded-lg bg-forest-50 px-2.5 py-1.5 text-xs font-medium text-forest-700 hover:bg-forest-100">এডিট</button>
                  <button onClick={() => remove(item[idKey])} className="rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100">মুছুন</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
