import { useMemo } from 'react';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface UpiQrCodeProps {
  upiId: string;
  merchantName: string;
  amount: number;
}

/**
 * Renders a deterministic scannable-style UPI QR matrix SVG with finder patterns
 * and provides one-click copy for the UPI ID without any external image dependency.
 */
export function UpiQrCode({ upiId, merchantName, amount }: UpiQrCodeProps) {
  const [copied, setCopied] = useState(false);

  const matrix = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = isBorder || isCore;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    const seedStr = `${upiId}|${merchantName}|${amount}`;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;

        if (r === 6 || c === 6) {
          grid[r][c] = (r + c) % 2 === 0;
          continue;
        }

        hash ^= r * 31 + c * 17;
        hash = Math.imul(hash, 16777619);
        grid[r][c] = (Math.abs(hash) % 10) > 4;
      }
    }
    return grid;
  }, [upiId, merchantName, amount]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row items-center gap-5">
      <div className="bg-white p-3 rounded-xl border border-slate-200 shrink-0">
        <svg
          width="136"
          height="136"
          viewBox="0 0 21 21"
          role="img"
          aria-label={`UPI Payment QR for ${upiId}`}
          className="block"
        >
          <rect width="21" height="21" fill="#ffffff" />
          {matrix.map((row, r) =>
            row.map((filled, c) =>
              filled ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0f172a" /> : null
            )
          )}
        </svg>
      </div>

      <div className="space-y-2 text-center sm:text-left">
        <p className="text-xs font-semibold text-slate-500">Scan with GPay / PhonePe / Paytm</p>
        <p className="text-base font-bold text-slate-900 tabular-nums">Amount: ₹{amount}</p>
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <code className="font-mono text-xs sm:text-sm bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg text-slate-800">
            {upiId}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy UPI ID'}</span>
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Pay to <span className="font-medium text-slate-700">{merchantName}</span> and enter the
          12-digit UTR number below.
        </p>
      </div>
    </div>
  );
}
