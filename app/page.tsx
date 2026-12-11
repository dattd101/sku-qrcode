'use client';
import { useState, type FormEvent } from 'react';
import QRCode from 'qrcode';

type Result = {url: string; png: string; svg: string; size: number};
function normalizeUrl(value: string) {
  const input = value.trim();
  if (!input || /\s/.test(input)) throw new Error('Vui lòng nhập URL hợp lệ, không chứa khoảng trắng.');
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`;
  let parsed: URL;
  try { parsed = new URL(candidate); } catch { throw new Error('Đường dẫn URL không hợp lệ.'); }
  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) throw new Error('Chỉ hỗ trợ URL HTTP/HTTPS không chứa thông tin đăng nhập.');
  return parsed.href;
}
function luminance(hex: string) {
  const rgb = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255).map(v => v <= 0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4);
  return rgb[0]*0.2126 + rgb[1]*0.7152 + rgb[2]*0.0722;
}
export default function Home() {
  const [url,setUrl] = useState('');
  const [size,setSize] = useState(300);
  const [color,setColor] = useState('#000000');
  const [level,setLevel] = useState<'L'|'M'|'Q'|'H'>('M');
  const [result,setResult] = useState<Result|null>(null);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  async function generate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(''); setResult(null);
    try {
      const valid = normalizeUrl(url);
      if (1.05/(luminance(color)+0.05) < 4.5) throw new Error('Hãy chọn màu QR tối hơn để dễ quét trên nền trắng.');
      const options = {width:size, margin:4, errorCorrectionLevel:level, color:{dark:color,light:'#ffffff'}};
      const [png,svg] = await Promise.all([QRCode.toDataURL(valid,options),QRCode.toString(valid,{...options,type:'svg'})]);
      setResult({url:valid,png,svg,size});
    } catch (err) {setError(err instanceof Error ? err.message : 'Không thể tạo mã QR.');} finally {setBusy(false);}
  }
  function download(format: 'png'|'svg') {
    if (!result) return;
    const href = format === 'png' ? result.png : URL.createObjectURL(new Blob([result.svg],{type:'image/svg+xml'}));
    const a = document.createElement('a'); a.href=href; a.download=`qrcode-${Date.now()}.${format}`; document.body.appendChild(a); a.click(); a.remove();
    if(format==='svg') setTimeout(()=>URL.revokeObjectURL(href),1000);
  }
  function reset(){setUrl('');setSize(300);setColor('#000000');setLevel('M');setResult(null);setError('');}
  return <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 sm:py-20">
    <header className="mb-10"><span className="text-sm font-bold tracking-widest text-indigo-600">QR STUDIO</span><h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Tạo mã QR từ URL</h1><p className="mt-3 text-slate-600">Miễn phí, không cần đăng nhập. Dữ liệu được xử lý trên thiết bị của bạn.</p></header>
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={generate} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold">Thiết lập mã QR</h2>
        <fieldset disabled={busy} className="space-y-5 disabled:opacity-70">
          <label className="block space-y-2"><span className="font-medium">Đường dẫn URL</span><input className="field" type="text" inputMode="url" placeholder="https://example.com" required maxLength={4096} value={url} onChange={e=>setUrl(e.target.value)}/></label>
          <label className="block space-y-2"><span className="font-medium">Kích thước ảnh</span><select className="field" value={size} onChange={e=>setSize(Number(e.target.value))}>{[200,300,500,1000,2000].map(n=><option key={n} value={n}>{n} × {n} px</option>)}</select></label>
          <label className="block space-y-2"><span className="font-medium">Màu mã QR</span><span className="flex items-center gap-3"><input type="color" className="h-12 w-16 cursor-pointer" value={color} onChange={e=>setColor(e.target.value)}/><span className="font-mono">{color}</span></span></label>
          <label className="block space-y-2"><span className="font-medium">Mức sửa lỗi</span><select className="field" value={level} onChange={e=>setLevel(e.target.value as typeof level)}><option value="L">L – 7%</option><option value="M">M – 15% (mặc định)</option><option value="Q">Q – 25%</option><option value="H">H – 30%</option></select></label>
          <button className="btn w-full bg-indigo-600 text-white hover:bg-indigo-700" type="submit">{busy?'Đang tạo…':'Tạo mã QR'}</button>
          <button className="btn w-full border border-slate-300" type="button" onClick={reset}>Đặt lại</button>
        </fieldset>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      </form>
      <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-live="polite"><h2 className="text-xl font-bold">Xem trước</h2>
        {result ? <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-5"><img src={result.png} alt="Mã QR của URL đã tạo" width={result.size} height={result.size} className="h-auto w-full max-w-[300px] rounded-lg border border-slate-200"/><p className="max-w-full break-all text-center text-sm text-slate-600">{result.url}</p><div className="grid w-full grid-cols-2 gap-3"><button className="btn bg-indigo-600 text-white" onClick={()=>download('png')}>Tải PNG</button><button className="btn border border-indigo-600 text-indigo-700" onClick={()=>download('svg')}>Tải SVG</button></div><p className="text-center text-xs text-slate-500">Hãy quét thử trước khi in hoặc chia sẻ.</p></div> : <div className="mt-6 flex min-h-72 flex-1 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">{busy?'Đang tạo mã QR…':'Mã QR của bạn sẽ xuất hiện tại đây.'}</div>}
      </section>
    </div><footer className="mt-8 text-center text-sm text-slate-500">Static QR Code · Không giới hạn lượt quét · Không tự hết hạn</footer>
  </main>;
}
