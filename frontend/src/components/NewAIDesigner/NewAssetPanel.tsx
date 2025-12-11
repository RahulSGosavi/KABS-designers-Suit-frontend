import React, { useMemo, useRef, useState } from 'react';
import { useNewAIDesignerStore } from '../../state/useNewAIDesignerStore';

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (token: string) => void;
          }) => {
            requestAccessToken: () => void;
          };
        };
      };
    };
  }
}

export const NewAssetPanel: React.FC = () => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { uploads, addUpload, removeUpload, pricing, clearPricing, sceneItems, updatePricingItem, variants, selectedVariantId, prompt } = useNewAIDesignerStore();
  const [savingToDrive, setSavingToDrive] = useState(false);

  const pricingTotal = useMemo(
    () =>
      pricing.reduce((sum, p) => {
        const line = (p.quantity || 0) * (p.unitPrice || 0);
        return sum + line;
      }, 0),
    [pricing]
  );

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    addUpload({
      id: `${Date.now()}`,
      name: file.name,
      url,
      type: file.type.includes('pdf') ? 'pdf' : 'image',
    });
    if (fileRef.current) {
      fileRef.current.value = '';
    }
  };

  const handleExport = (mode: 'pdf' | 'drive' = 'pdf') => {
    const win = window.open('', '_blank');
    if (!win) return;
    const selected = variants.find((v) => v.id === selectedVariantId);
    const imgHtml = selected?.imageUrl
      ? `<div style="margin-bottom:12px;"><h3>Design Preview</h3><img src="${selected.imageUrl}" style="max-width:100%;height:auto;border:1px solid #ccc;border-radius:6px;" /></div>`
      : '';
    const pricingRows = pricing
      .map(
        (p) =>
          `<tr><td>${p.label}</td><td>${p.quantity}</td><td>${p.unit}</td><td>${p.currency} ${p.unitPrice.toFixed(
            2
          )}</td><td>${(p.quantity * p.unitPrice).toFixed(2)}</td></tr>`
      )
      .join('');
    const sceneRows = sceneItems
      .map((s) => `<tr><td>${s.label}</td><td>${s.type}</td><td>${s.width || '-'} x ${s.height || '-'}</td></tr>`)
      .join('');
    win.document.write(`
      <html>
        <head>
          <title>Design Export</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 16px; }
            table { border-collapse: collapse; width: 100%; margin-bottom: 16px; }
            th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; font-size: 12px; }
            th { background: #f5f5f5; }
          </style>
        </head>
        <body>
          <h2>Project</h2>
          <p>${prompt || 'Design prompt not provided.'}</p>
          ${imgHtml}
          <h2>Measurements</h2>
          <table>
            <tr><th>Item</th><th>Type</th><th>Size (w x h)</th></tr>
            ${sceneRows || '<tr><td colspan="3">No measurement data</td></tr>'}
          </table>
          <h2>Pricing Sheet</h2>
          <table>
            <tr><th>Item</th><th>Qty</th><th>Unit</th><th>Unit Price</th><th>Line Total</th></tr>
            ${pricingRows || '<tr><td colspan="5">No line items</td></tr>'}
            <tr><td colspan="4" style="text-align:right;"><strong>Total</strong></td><td><strong>$${pricingTotal.toFixed(
              2
            )}</strong></td></tr>
          </table>
          <p>Generated from KABS 3d AI design tool</p>
          <script>
            window.print();
            window.onafterprint = () => window.close();
          </script>
        </body>
      </html>
    `);
    win.document.close();

    if (mode === 'drive') {
      handleSaveToGoogleDrive();
    }
  };

  const loadGoogleDriveAPI = (): Promise<string> => {
    return new Promise((resolve, reject) => {
      const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || '';
      const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

      if (!GOOGLE_API_KEY || !GOOGLE_CLIENT_ID) {
        reject(new Error('Google Drive API credentials not configured. Please set VITE_GOOGLE_API_KEY and VITE_GOOGLE_CLIENT_ID in environment variables.'));
        return;
      }

      // Load Google API script if not loaded
      if (!window.gapi) {
        const script = document.createElement('script');
        script.src = 'https://apis.google.com/js/api.js';
        script.onload = () => {
          window.gapi?.load('client', async () => {
            try {
              await window.gapi?.client?.init({
                apiKey: GOOGLE_API_KEY,
                clientId: GOOGLE_CLIENT_ID,
                scope: 'https://www.googleapis.com/auth/drive.file',
                discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
              });
              
              // Get access token
              if (!window.google) {
                const authScript = document.createElement('script');
                authScript.src = 'https://accounts.google.com/gsi/client';
                authScript.onload = () => {
                  const tokenClient = window.google?.accounts.oauth2.initTokenClient({
                    client_id: GOOGLE_CLIENT_ID,
                    scope: 'https://www.googleapis.com/auth/drive.file',
                    callback: (token: string) => {
                      if (token) {
                        resolve(token);
                      } else {
                        reject(new Error('Failed to authenticate with Google'));
                      }
                    },
                  });
                  if (!tokenClient) {
                    reject(new Error('Failed to initialize Google token client'));
                    return;
                  }
                  tokenClient.requestAccessToken();
                };
                authScript.onerror = () => reject(new Error('Failed to load Google Auth script'));
                document.head.appendChild(authScript);
              } else {
                const tokenClient = window.google.accounts.oauth2.initTokenClient({
                  client_id: GOOGLE_CLIENT_ID,
                  scope: 'https://www.googleapis.com/auth/drive.file',
                  callback: (token: string) => {
                    if (token) {
                      resolve(token);
                    } else {
                      reject(new Error('Failed to authenticate with Google'));
                    }
                  },
                });
                if (!tokenClient) {
                  reject(new Error('Failed to initialize Google token client'));
                  return;
                }
                tokenClient.requestAccessToken();
              }
            } catch (error) {
              reject(error);
            }
          });
        };
        script.onerror = () => reject(new Error('Failed to load Google API'));
        document.head.appendChild(script);
      } else {
        // API already loaded, just get token
        const tokenClient = window.google?.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/drive.file',
          callback: (token: string) => {
            if (token) {
              resolve(token);
            } else {
              reject(new Error('Failed to authenticate with Google'));
            }
          },
        });
        if (!tokenClient) {
          reject(new Error('Failed to initialize Google token client'));
          return;
        }
        tokenClient.requestAccessToken();
      }
    });
  };

  const handleSaveToGoogleDrive = async () => {
    setSavingToDrive(true);
    try {
      const token = await loadGoogleDriveAPI();
      
      // Create HTML content for export
      const selected = variants.find((v) => v.id === selectedVariantId);
      const imgHtml = selected?.imageUrl
        ? `<div style="margin-bottom:12px;"><h3>Design Preview</h3><img src="${selected.imageUrl}" style="max-width:100%;height:auto;border:1px solid #ccc;border-radius:6px;" /></div>`
        : '';
      const pricingRows = pricing
        .map(
          (p) =>
            `<tr><td>${p.label}</td><td>${p.quantity}</td><td>${p.unit}</td><td>${p.currency} ${p.unitPrice.toFixed(
              2
            )}</td><td>${(p.quantity * p.unitPrice).toFixed(2)}</td></tr>`
        )
        .join('');
      const sceneRows = sceneItems
        .map((s) => `<tr><td>${s.label}</td><td>${s.type}</td><td>${s.width || '-'} x ${s.height || '-'}</td></tr>`)
        .join('');
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Design Export</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 16px; }
              table { border-collapse: collapse; width: 100%; margin-bottom: 16px; }
              th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; font-size: 12px; }
              th { background: #f5f5f5; }
            </style>
          </head>
          <body>
            <h2>Project</h2>
            <p>${prompt || 'Design prompt not provided.'}</p>
            ${imgHtml}
            <h2>Measurements</h2>
            <table>
              <tr><th>Item</th><th>Type</th><th>Size (w x h)</th></tr>
              ${sceneRows || '<tr><td colspan="3">No measurement data</td></tr>'}
            </table>
            <h2>Pricing Sheet</h2>
            <table>
              <tr><th>Item</th><th>Qty</th><th>Unit</th><th>Unit Price</th><th>Line Total</th></tr>
              ${pricingRows || '<tr><td colspan="5">No line items</td></tr>'}
              <tr><td colspan="4" style="text-align:right;"><strong>Total</strong></td><td><strong>$${pricingTotal.toFixed(2)}</strong></td></tr>
            </table>
            <p>Generated from KABS 3d AI design tool</p>
          </body>
        </html>
      `;

      // Convert HTML to blob
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const fileName = `AI_Design_Export_${new Date().toISOString().split('T')[0]}.html`;

      // Upload to Google Drive
      const metadata = {
        name: fileName,
        mimeType: 'text/html',
      };

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', blob);

      const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: form,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `Failed to upload to Google Drive: ${response.statusText}`);
      }

      const result = await response.json();
      alert(`Successfully saved to Google Drive!\nFile: ${fileName}\nYou can find it in your Google Drive.`);
      
      // Optionally open the file in Google Drive
      if (result.id) {
        const openInDrive = confirm('File saved successfully! Would you like to open it in Google Drive?');
        if (openInDrive) {
          window.open(`https://drive.google.com/file/d/${result.id}/view`, '_blank');
        }
      }
    } catch (error) {
      console.error('Failed to save to Google Drive:', error);
      alert(`Failed to save to Google Drive: ${error instanceof Error ? error.message : 'Unknown error'}\n\nPlease make sure:\n1. Google Drive API credentials are configured\n2. You have granted permission to access Google Drive`);
    } finally {
      setSavingToDrive(false);
    }
  };

  return (
    <div className="w-64 border-l border-slate-800 bg-slate-950 p-4 hidden xl:block">
      <div className="text-sm font-semibold text-white mb-3">Assets</div>
      <div className="text-xs text-slate-400 mb-3">
        Upload PDFs or images; they will be stored in-session.
      </div>
      <button
        type="button"
        className="w-full rounded-md border border-slate-700 px-3 py-2 text-sm text-white hover:border-cyan-500"
        onClick={() => fileRef.current?.click()}
      >
        Upload PDF / Image
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,image/*"
        onChange={handleUpload}
        className="hidden"
      />
      <div className="mt-3 space-y-2 text-xs text-slate-300">
        {uploads.length === 0 && <div className="text-slate-500">No uploads yet.</div>}
        {uploads.map((u) => (
          <div
            key={u.id}
            className="rounded border border-slate-800 p-2 flex items-center justify-between"
          >
            <span className="truncate">{u.name}</span>
            <button
              type="button"
              className="text-amber-300 hover:text-amber-200 text-[11px]"
              onClick={() => removeUpload(u.id)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 border-t border-slate-800 pt-3">
        <div className="text-sm font-semibold text-white mb-2">Pricing Sheet</div>
        <div className="text-xs text-slate-400 mb-2">
          Items added from catalogs will appear here. Export coming next.
        </div>
        <div className="space-y-2 text-xs text-slate-200 max-h-40 overflow-auto">
          {pricing.length === 0 && <div className="text-slate-500">No line items yet.</div>}
        {pricing.map((p) => (
          <div key={p.id} className="rounded border border-slate-800 p-2 space-y-1">
            <div className="font-semibold text-white">{p.label}</div>
            <div className="flex gap-2 text-[11px] text-slate-300 items-center">
              <label className="flex items-center gap-1">
                Qty
                <input
                  type="number"
                  className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                  value={p.quantity}
                  onChange={(e) => updatePricingItem(p.id, { quantity: Number(e.target.value) })}
                />
              </label>
              <label className="flex items-center gap-1">
                Unit
                <input
                  className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                  value={p.unit}
                  onChange={(e) => updatePricingItem(p.id, { unit: e.target.value })}
                />
              </label>
              <label className="flex items-center gap-1">
                Price
                <input
                  type="number"
                  className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                  value={p.unitPrice}
                  onChange={(e) => updatePricingItem(p.id, { unitPrice: Number(e.target.value) })}
                />
              </label>
            </div>
            <div className="text-slate-400">
              {p.quantity} × {p.unit} @ {p.currency} {p.unitPrice.toFixed(2)}
            </div>
          </div>
        ))}
        </div>
        <div className="mt-2 text-xs text-slate-300 flex items-center justify-between">
          <span>Total</span>
          <span className="font-semibold text-white">${pricingTotal.toFixed(2)}</span>
        </div>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            className="flex-1 rounded-md border border-slate-700 px-3 py-2 text-xs text-white hover:border-cyan-500"
            onClick={() => handleExport('pdf')}
          >
            Export PDF
          </button>
          <button
            type="button"
            className="flex-1 rounded-md border border-slate-700 px-3 py-2 text-xs text-white hover:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handleExport('drive')}
            disabled={savingToDrive}
          >
            {savingToDrive ? 'Saving...' : 'Save to Drive'}
          </button>
          <button
            type="button"
            className="rounded-md border border-slate-700 px-3 py-2 text-xs text-amber-200 hover:border-amber-400"
            onClick={clearPricing}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

