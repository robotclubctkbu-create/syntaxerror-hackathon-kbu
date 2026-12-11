import { useEffect, useState } from 'react';
import { STAFF_USERS } from './data';

// ===== ธีมสี (ตามภาพทีม UI) =====
// ว่าง = เขียว + ✓ + คำว่า "ว่าง" | ไม่ว่าง = แดง + 🚗 + คำว่า "ไม่ว่าง"
// (มีไอคอน + คำกำกับทุกจุด คนตาบอดสีจึงยังอ่านสถานะได้)
export const UI = {
  navy: '#1E2A3A',
  cream: '#FAF6EF',
  orange: '#E8590C',
  yellow: '#FACC15',
  free: '#059669', // ข้อความ "ว่าง"
  freeFill: '#10B981', // พื้นช่องว่าง
  busy: '#E11D48', // ข้อความ "ไม่ว่าง"
  busyBg: '#FFE4E6', // พื้นช่องไม่ว่าง (สีอ่อน)
  freeBg: '#D1FAE5', // พื้นช่องว่าง (สีอ่อน)
  gray: '#5B6573',
  line: '#D9DEE5',
  font: "'Kanit', 'Leelawadee UI', 'Segoe UI', sans-serif",
};

// การ์ดขอบดำ + เงาทึบ (ตามสไตล์ทีม UI)
export const card = {
  background: '#ffffff',
  border: `2px solid ${UI.navy}`,
  borderRadius: '20px',
  boxShadow: `4px 4px 0 ${UI.navy}`,
};

const inputStyle = {
  padding: '12px 14px',
  borderRadius: '12px',
  border: `2px solid ${UI.navy}`,
  fontSize: '16px',
  background: '#fff',
  color: UI.navy,
  fontFamily: UI.font,
};

// ===== หน้าแรก: อาคารจอดรถหลัก =====
export function LandingPage({ onEnter, onOpenStaff }) {
  return (
    <div style={{ display: 'grid', gap: '18px', justifyItems: 'center', textAlign: 'center', padding: '28px 6px' }}>
      <div style={{ display: 'grid', gap: '8px', justifyItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, color: UI.navy }}>อาคารจอดรถหลัก</h1>
        <span style={{ fontSize: '15px', fontWeight: 800, color: UI.orange, background: '#FFF1E6', border: '1px solid #FDBA74', borderRadius: '8px', padding: '4px 12px', letterSpacing: '0.5px' }}>
          KBU SMART PARKING
        </span>
      </div>

      {/* ภาพประกอบอาคาร (Inline SVG ไม่ต้องลงไลบรารี) */}
      <div style={{ ...card, width: '100%', maxWidth: '300px', padding: '14px', background: '#FFF8EE' }}>
        <svg viewBox="0 0 260 170" width="100%" role="img" aria-label="ภาพอาคารจอดรถ">
          <rect x="60" y="30" width="120" height="120" rx="10" fill="#fff" stroke={UI.navy} strokeWidth="4" />
          <rect x="70" y="12" width="100" height="26" rx="8" fill={UI.orange} stroke={UI.navy} strokeWidth="3" />
          <text x="120" y="30" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">SMART P</text>
          {[52, 76, 100].map((y) => (
            <g key={y}>
              <rect x="74" y={y} width="92" height="16" rx="4" fill="#fff" stroke={UI.navy} strokeWidth="2" />
              <circle cx="86" cy={y + 8} r="3.5" fill={UI.freeFill} />
              <circle cx="98" cy={y + 8} r="3.5" fill={UI.busy} />
              <rect x="110" y={y + 5} width="46" height="6" rx="3" fill="#FDBA74" />
            </g>
          ))}
          <rect x="102" y="122" width="36" height="28" rx="4" fill={UI.navy} />
          <rect x="108" y="127" width="24" height="7" rx="2" fill={UI.freeFill} />
          <rect x="20" y="150" width="220" height="10" rx="5" fill={UI.navy} />
          <rect x="22" y="124" width="46" height="18" rx="6" fill={UI.orange} stroke={UI.navy} strokeWidth="2.5" />
          <circle cx="32" cy="144" r="5" fill={UI.navy} />
          <circle cx="58" cy="144" r="5" fill={UI.navy} />
          <circle cx="218" cy="26" r="9" fill={UI.yellow} stroke={UI.navy} strokeWidth="2" />
        </svg>
      </div>

      <button
        onClick={onEnter}
        style={{ ...card, width: '100%', maxWidth: '380px', background: UI.yellow, padding: '16px', fontSize: '20px', fontWeight: 800, color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}
      >
        เข้าสู่อาคารจอดรถ ➜
      </button>
      <button
        onClick={onOpenStaff}
        style={{ ...card, boxShadow: `3px 3px 0 ${UI.navy}`, width: '100%', maxWidth: '380px', borderRadius: '16px', padding: '12px', fontSize: '15px', fontWeight: 700, color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}
      >
        🛡️ ลงทะเบียนสำหรับเจ้าหน้าที่
      </button>
    </div>
  );
}

// ===== ป๊อปอัปลงทะเบียนเจ้าหน้าที่ =====
// ตรวจรหัสจาก STAFF_USERS ใน data.js (ข้อมูลจำลอง)
// จุดเชื่อมต่อ Supabase Auth (อนาคต): เปลี่ยนเป็นล็อกอินจริงด้วยบัญชีเจ้าหน้าที่
export function StaffLoginModal({ onClose, onLogin }) {
  const [staffId, setStaffId] = useState('');
  const [fullName, setFullName] = useState('');
  const [err, setErr] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const found = STAFF_USERS.find((u) => u.id.toLowerCase() === staffId.trim().toLowerCase());
    if (!found) {
      setErr('ไม่พบรหัสเจ้าหน้าที่นี้ในระบบ (ทดสอบ: KBU-SEC-01)');
      return;
    }
    onLogin({ ...found, name: fullName.trim() || found.name });
  };

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(30,42,58,0.55)', display: 'grid', placeItems: 'center', padding: '16px' }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ลงทะเบียนสำหรับเจ้าหน้าที่"
        onClick={(e) => e.stopPropagation()}
        style={{ ...card, boxShadow: `6px 6px 0 ${UI.orange}`, width: '100%', maxWidth: '420px', padding: '16px', display: 'grid', gap: '14px', fontFamily: UI.font }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '40px', height: '40px', borderRadius: '10px', background: UI.navy, display: 'grid', placeItems: 'center', fontSize: '20px' }}>🛡️</span>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: '18px', color: UI.navy, display: 'block' }}>ลงทะเบียนสำหรับเจ้าหน้าที่</strong>
            <span style={{ fontSize: '13px', color: UI.gray }}>บันทึกจุดตรวจ รปภ. ประจำเวร</span>
          </div>
          <button onClick={onClose} aria-label="ปิด" style={{ ...card, boxShadow: 'none', borderRadius: '10px', width: '38px', height: '38px', fontSize: '18px', fontWeight: 800, color: UI.navy, cursor: 'pointer' }}>
            ✕
          </button>
        </div>

        <form onSubmit={submit} style={{ background: UI.cream, border: `2px solid ${UI.navy}`, borderRadius: '14px', padding: '14px', display: 'grid', gap: '10px' }}>
          <label style={{ display: 'grid', gap: '6px', fontSize: '14px', fontWeight: 700, color: UI.navy }}>
            รหัสเจ้าหน้าที่
            <input value={staffId} onChange={(e) => setStaffId(e.target.value)} placeholder="เช่น KBU-SEC-01" style={inputStyle} autoFocus />
          </label>
          <label style={{ display: 'grid', gap: '6px', fontSize: '14px', fontWeight: 700, color: UI.navy }}>
            ชื่อ-นามสกุล
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="เช่น สมชาย ใจดี" style={inputStyle} />
          </label>
          {err && <div style={{ color: UI.busy, fontSize: '13px', fontWeight: 700 }}>⚠️ {err}</div>}
          <button type="submit" style={{ ...card, boxShadow: `3px 3px 0 ${UI.navy}`, background: UI.yellow, padding: '13px', fontSize: '16px', fontWeight: 800, color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}>
            ยืนยันลงทะเบียนเจ้าหน้าที่ปฏิบัติงาน
          </button>
        </form>
      </div>
    </div>
  );
}

// ===== ระบบป้ายทะเบียน (กรอกแบบ OTP + จังหวัด) =====
const PROVINCES = [
  'กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร', 'ขอนแก่น', 'จันทบุรี', 'ฉะเชิงเทรา',
  'ชลบุรี', 'ชัยนาท', 'ชัยภูมิ', 'ชุมพร', 'เชียงราย', 'เชียงใหม่', 'ตรัง', 'ตราด', 'ตาก', 'นครนายก',
  'นครปฐม', 'นครพนม', 'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี', 'นราธิวาส', 'น่าน',
  'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์', 'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา',
  'พะเยา', 'พังงา', 'พัทลุง', 'พิจิตร', 'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์', 'แพร่', 'ภูเก็ต',
  'มหาสารคาม', 'มุกดาหาร', 'แม่ฮ่องสอน', 'ยโสธร', 'ยะลา', 'ร้อยเอ็ด', 'ระนอง', 'ระยอง', 'ราชบุรี',
  'ลพบุรี', 'ลำปาง', 'ลำพูน', 'เลย', 'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล', 'สมุทรปราการ',
  'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี', 'สุโขทัย', 'สุพรรณบุรี',
  'สุราษฎร์ธานี', 'สุรินทร์', 'หนองคาย', 'หนองบัวลำภู', 'อ่างทอง', 'อำนาจเจริญ', 'อุดรธานี',
  'อุตรดิตถ์', 'อุทัยธานี', 'อุบลราชธานี',
];

// แยกข้อความที่พิมพ์ → { lead, letters, num } ตามแพทเทิร์นป้ายจริง
// เลขนำหน้า 0–1 ตัว + อักษรไทย 1–2 ตัว + เลข 1–4 ตัว (เช่น 1กข 1234, กข 1234, ป้ายประมูล 9กก 9 / 1ก 99)
// คืน null ถ้าพิมพ์ผิดแพทเทิร์น (ช่องจะไม่รับตัวอักษรนั้น)
export function parsePlate(raw) {
  const s = String(raw || '').replace(/[\s\-.]/g, '');
  const m = s.match(/^(\d?)([ก-ฮ]{0,2})(\d{0,4})$/);
  if (!m) return null;
  const [, lead, letters, num] = m;
  // ยังไม่มีอักษรแต่มีเลขท้าย = ผิดแพทเทิร์น (เช่น 12 ก่อนพิมพ์อักษร)
  if (!letters && num) return null;
  return { lead, letters, num };
}

// รูปแบบมาตรฐาน (ใช้เทียบว่าเป็นรถคันเดียวกัน): "1กข 1234 กรุงเทพมหานคร"
export function formatPlate(p, province) {
  if (!p || !p.letters || !p.num) return '';
  return `${p.lead}${p.letters} ${p.num}${province ? ' ' + province : ''}`;
}

// แยกทะเบียนที่เก็บไว้กลับเป็นส่วนๆ (ใช้ตอนแก้ไข)
export function splitStoredPlate(stored) {
  const text = String(stored || '').trim();
  const province = PROVINCES.find((pv) => text.endsWith(pv)) || '';
  const head = province ? text.slice(0, -province.length) : text;
  return { raw: head.replace(/\s/g, ''), province };
}

// ช่องกรอกทะเบียนแบบ OTP: กล่องล็อกตำแหน่ง เพิ่ม/ลดตามแพทเทิร์นอัตโนมัติ
export function PlateInput({ raw, onRaw, autoFocus }) {
  const p = parsePlate(raw) || { lead: '', letters: '', num: '' };
  const box = (ch, kind, key, optional) => (
    <span
      key={key}
      style={{
        width: '34px',
        height: '46px',
        borderRadius: '10px',
        display: 'grid',
        placeItems: 'center',
        fontSize: '22px',
        fontWeight: 800,
        color: UI.navy,
        background: ch ? '#fff' : UI.cream,
        border: `2px ${ch ? 'solid' : optional ? 'dashed' : 'solid'} ${ch ? UI.navy : kind === 'letter' ? '#FDBA74' : UI.line}`,
      }}
    >
      {ch || ''}
    </span>
  );
  // จำนวนกล่อง: เลขนำหน้า 1 (เส้นประ = ไม่บังคับ), อักษร 2 (ตัวที่ 2 ไม่บังคับ), เลขท้าย 4 (เพิ่มลดได้)
  const leadBox = box(p.lead, 'num', 'l0', true);
  const letterBoxes = [0, 1].map((i) => box(p.letters[i], 'letter', 'a' + i, i === 1));
  const numBoxes = [0, 1, 2, 3].map((i) => box(p.num[i], 'num', 'n' + i, i > 0));

  return (
    <label style={{ position: 'relative', display: 'block', cursor: 'text' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }} aria-hidden="true">
        {leadBox}
        <span style={{ width: '4px' }} />
        {letterBoxes}
        <span style={{ width: '10px', textAlign: 'center', fontWeight: 800, color: UI.gray }}>–</span>
        {numBoxes}
      </div>
      {/* ช่องกรอกจริง (มองไม่เห็น) รับคีย์บอร์ดมือถือ */}
      <input
        value={raw}
        onChange={(e) => {
          const v = e.target.value.replace(/[\s\-.]/g, '');
          if (v === '' || parsePlate(v)) onRaw(v);
        }}
        autoFocus={autoFocus}
        autoComplete="off"
        aria-label="เลขทะเบียนรถ เช่น 1กข1234"
        style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', fontSize: '16px' }}
      />
      <div style={{ fontSize: '12px', color: UI.gray, marginTop: '6px' }}>
        พิมพ์ต่อกันได้เลย เช่น 1กข1234 · กล่องเส้นประ = ไม่บังคับ (ป้ายเก่า/ป้ายประมูล)
      </div>
    </label>
  );
}

// ปุ่มเลือกจังหวัด: เลื่อนหาหรือพิมพ์ค้นหาเพื่อกรอง
export function ProvincePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const list = PROVINCES.filter((p) => p.includes(q.trim()));

  return (
    <div style={{ display: 'grid', gap: '6px' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{ ...inputStyle, textAlign: 'left', display: 'flex', justifyContent: 'space-between', cursor: 'pointer', color: value ? UI.navy : UI.gray }}
      >
        <span>{value || 'เลือกจังหวัดทะเบียนรถ'}</span>
        <span>{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div style={{ border: `2px solid ${UI.navy}`, borderRadius: '12px', background: '#fff', padding: '8px', display: 'grid', gap: '6px' }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 พิมพ์ค้นหาจังหวัด" autoFocus style={{ ...inputStyle, border: `1px solid ${UI.line}`, padding: '10px 12px' }} />
          <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'grid' }}>
            {list.length === 0 && <div style={{ padding: '10px', color: UI.gray, fontSize: '14px' }}>ไม่พบจังหวัด</div>}
            {list.map((p) => (
              <button
                type="button"
                key={p}
                onClick={() => { onChange(p); setOpen(false); setQ(''); }}
                style={{ textAlign: 'left', padding: '10px 12px', border: 'none', borderRadius: '8px', background: p === value ? '#FFF1E6' : 'transparent', color: UI.navy, fontSize: '15px', fontWeight: p === value ? 800 : 500, cursor: 'pointer' }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ===== ผังช่องจอด: สร้างจาก "จำนวนคัน" + จำทะเบียนรายช่อง =====
// Database เก็บแค่ total/occupied ต่อโซน และทะเบียนอยู่ใน parking_logs (ไม่ได้ผูกกับช่อง)
// จึงจัดลำดับช่องแบบคงที่ (seed จากรหัสโซน) แล้วระบาย occupied ช่องแรกเป็น "ไม่ว่าง"
// ทะเบียนรายช่องจำไว้ในหน้าเว็บ (slotMap ใน App.jsx) ส่วนยอดจอด/รายการเข้า-ออกบันทึกลง Supabase จริง
// จุดเชื่อมต่อ Supabase (อนาคต): สร้างตาราง slots (code, floor_id, plate) แทน slotMap
function seedOrder(seedText, n) {
  let h = 0;
  for (const c of seedText) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rand = () => {
    h = (h * 1664525 + 1013904223) >>> 0;
    return h / 4294967296;
  };
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function slotCode(floor, i, half) {
  const tag = floor.id.replace(/^F/, '');
  return i < half ? `${tag}-A${i + 1}` : `${tag}-B${i - half + 1}`;
}

// คืนรายการช่องทั้งหมดของชั้น [{ code, busy, plate, logId }]
export function resolveSlots(floor, logs = [], slotMap = {}) {
  const total = Math.max(0, floor.total);
  const used = Math.min(Math.max(0, floor.occupied), total);
  const order = seedOrder(floor.id, total);
  const half = Math.ceil(total / 2);
  // ทะเบียนจากรายการ "เข้าจอด" ของชั้นนี้ (ใหม่สุดก่อน)
  const inLogs = logs.filter((l) => l.floor_id === floor.id && l.action === 'IN');

  const saved = slotMap[floor.id];
  let slots;
  if (saved && saved.length === total) {
    slots = saved.map((s) => ({ ...s }));
  } else {
    slots = Array.from({ length: total }, (_, i) => ({ code: slotCode(floor, i, half), busy: false, plate: null, logId: null }));
  }

  // ปรับให้จำนวนช่องไม่ว่างตรงกับยอดจริงใน DB (เช่นมีคนสแกน QR จากมือถืออีกเครื่อง)
  let busyCount = slots.filter((s) => s.busy).length;
  const usedLogIds = new Set(slots.map((s) => s.logId).filter(Boolean));
  const freeLogs = inLogs.filter((l) => !usedLogIds.has(l.id));
  for (const idx of order) {
    if (busyCount >= used) break;
    if (!slots[idx].busy) {
      const lg = freeLogs.shift();
      slots[idx] = { ...slots[idx], busy: true, plate: lg ? lg.plate : null, logId: lg ? lg.id : null };
      busyCount++;
    }
  }
  for (const idx of [...order].reverse()) {
    if (busyCount <= used) break;
    if (slots[idx].busy) {
      slots[idx] = { ...slots[idx], busy: false, plate: null, logId: null };
      busyCount--;
    }
  }
  return slots;
}

// ช่องจอด 1 ช่อง: พื้นสีอ่อน + ขอบสี + ไอคอน + ข้อความ
function Slot({ slot, showPlate, onClick }) {
  const c = slot.busy
    ? { bg: UI.busyBg, line: UI.busy, text: '#BE123C' }
    : { bg: UI.freeBg, line: UI.freeFill, text: UI.free };
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      aria-label={`${slot.code} ${slot.busy ? 'ไม่ว่าง' : 'ว่าง'}`}
      style={{
        border: `2px solid ${c.line}`,
        background: c.bg,
        borderRadius: '12px',
        padding: '8px 10px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: '2px',
        minHeight: '46px',
        height: 'auto',
        width: '100%',
        boxSizing: 'border-box',
        textAlign: 'left',
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: onClick ? `2px 2px 0 ${c.line}` : 'none',
        fontFamily: UI.font,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
        <strong style={{ fontSize: '15px', color: UI.navy }}>{slot.code}</strong>
        <span style={{ fontSize: '13px', fontWeight: 800, color: c.text, whiteSpace: 'nowrap' }}>
          {slot.busy ? '🚗 ไม่ว่าง' : '✓ ว่าง'}
        </span>
      </div>
      {showPlate && slot.busy && (
        <span style={{ fontSize: '12px', fontWeight: 700, color: c.text }}>{slot.plate || 'ไม่ระบุทะเบียน'}</span>
      )}
    </Tag>
  );
}

const freeOf = (f) => f.total - f.occupied;

// ===== ส่วนกลาง: เลือกชั้น + ผังช่องจอด (ใช้ทั้งหน้านักศึกษาและเจ้าหน้าที่) =====
function FloorBoard({ floors, selected, onSelect, slots, showPlate = false, onSlotClick }) {
  const half = Math.ceil(slots.length / 2);
  const left = slots.slice(0, half);
  const right = slots.slice(half);
  const rows = Math.max(left.length, right.length);
  const clickFor = (s) => (onSlotClick ? () => onSlotClick(s) : undefined);

  return (
    <>
      <div style={{ ...card, padding: '14px', display: 'grid', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
          <div>
            <strong style={{ fontSize: '20px', color: UI.navy, display: 'block' }}>อาคารจอดรถหลัก · {selected.name}</strong>
            <span style={{ fontSize: '14px', color: UI.gray }}>{selected.sub_label} · ว่าง {freeOf(selected)} / {selected.total} ช่อง</span>
          </div>
          <span style={{ background: UI.navy, color: '#fff', borderRadius: '10px', padding: '4px 10px', fontSize: '13px', fontWeight: 800, whiteSpace: 'nowrap' }}>
            ว่าง {freeOf(selected)} / {selected.total}
          </span>
        </div>
        <div style={{ borderTop: `1px solid ${UI.line}`, paddingTop: '10px', fontSize: '15px', fontWeight: 700, color: UI.orange }}>
          เลือกดูจำนวนที่ว่างแต่ละชั้น
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          {floors.map((f) => {
            const active = f.id === selected.id;
            const full = freeOf(f) <= 0;
            return (
              <button
                key={f.id}
                onClick={() => onSelect(f.id)}
                aria-pressed={active}
                style={{
                  background: active ? UI.orange : '#fff',
                  color: active ? '#fff' : UI.navy,
                  border: `2px solid ${active ? UI.navy : UI.line}`,
                  boxShadow: active ? `3px 3px 0 ${UI.navy}` : 'none',
                  borderRadius: '12px',
                  padding: '8px 4px',
                  cursor: 'pointer',
                  fontFamily: UI.font,
                }}
              >
                <div style={{ fontSize: '16px', fontWeight: 800 }}>{f.name}</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: active ? '#fff' : full ? UI.busy : UI.free }}>
                  {full ? '🚗 เต็ม' : `✓ ว่าง ${freeOf(f)}`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ ...card, padding: '14px', display: 'grid', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: UI.gray, border: `1px solid ${UI.line}`, background: '#F6F7F9', borderRadius: '8px', padding: '4px 10px' }}>
              {onSlotClick ? '✏️ แตะช่องเพื่อแก้ไข / ลบ' : 'โหมดดูที่ว่าง (View-Only)'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '12px', fontSize: '13px', fontWeight: 800 }}>
            <span style={{ color: UI.free }}>✓ ว่าง</span>
            <span style={{ color: UI.busy }}>🚗 ไม่ว่าง</span>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px 1fr', gap: '6px', fontSize: '14px', fontWeight: 800, textAlign: 'center' }}>
          <div style={{ border: `2px solid ${UI.line}`, borderRadius: '10px', padding: '6px' }}>แถวซ้าย (A)</div>
          <div style={{ background: UI.navy, color: '#fff', borderRadius: '10px', padding: '6px 0', fontSize: '13px' }}>เลนกลาง</div>
          <div style={{ border: `2px solid ${UI.line}`, borderRadius: '10px', padding: '6px' }}>แถวขวา (B)</div>
        </div>
        <div style={{ maxHeight: '380px', overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 70px 1fr', gap: '6px', paddingRight: '2px' }}>
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} style={{ display: 'contents' }}>
              {left[i] ? <Slot slot={left[i]} showPlate={showPlate} onClick={clickFor(left[i])} /> : <div />}
              <div style={{ borderLeft: `2px dashed ${UI.line}`, borderRight: `2px dashed ${UI.line}`, background: UI.cream, display: 'grid', placeItems: 'center', fontSize: '11px', color: UI.gray }}>
                เลนช่อง {i + 1}
              </div>
              {right[i] ? <Slot slot={right[i]} showPlate={showPlate} onClick={clickFor(right[i])} /> : <div />}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ===== หน้าหลักนักศึกษา: ดูที่ว่างแต่ละชั้น (ดูอย่างเดียว) =====
// onOpenStaff / onBack รับไว้ให้เข้ากันได้กับของเดิม (ปุ่มย้อนกลับอยู่บน Header ใน App.jsx แล้ว)
// eslint-disable-next-line no-unused-vars
export function OverviewPage({ floors, isLiveDb, onOpenStaff, onBack, logs = [], slotMap = {} }) {
  const [selectedId, setSelectedId] = useState(null);

  const totalSlots = floors.reduce((s, f) => s + f.total, 0);
  const totalFree = totalSlots - floors.reduce((s, f) => s + f.occupied, 0);
  const selected = floors.find((f) => f.id === selectedId) || floors[0];
  // แนะนำอัตโนมัติ (กฎง่ายๆ ไม่ใช่ AI): โซนที่ว่างมากที่สุดตอนนี้
  // จุดเชื่อมต่อ Gemini API (อนาคต): วิเคราะห์ช่วงเวลาพีคเพื่อแนะนำแม่นขึ้น
  const best = floors.reduce((a, f) => (freeOf(f) > freeOf(a) ? f : a), floors[0]);

  if (!selected) return null;
  const free = freeOf(selected);

  return (
    <div style={{ display: 'grid', gap: '14px' }}>
      <div style={{ ...card, padding: '14px 16px', display: 'grid', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '14px', color: UI.gray, fontWeight: 600 }}>ว่างทั้งอาคารตอนนี้</div>
            <div style={{ fontSize: '38px', fontWeight: 800, color: UI.navy, lineHeight: 1.1 }}>
              {totalFree} <span style={{ fontSize: '17px', color: UI.gray, fontWeight: 600 }}>/ {totalSlots} ช่อง</span>
            </div>
          </div>
          <span style={{ fontSize: '13px', fontWeight: 700, color: isLiveDb ? UI.free : UI.gray }}>
            {isLiveDb ? '● อัปเดตสด (Realtime)' : '○ ข้อมูลตัวอย่าง'}
          </span>
        </div>
        {best && freeOf(best) > 0 && (
          <button
            onClick={() => setSelectedId(best.id)}
            style={{ background: '#ECFDF5', border: `2px solid ${UI.free}`, borderRadius: '12px', padding: '10px 12px', textAlign: 'left', fontSize: '15px', fontWeight: 700, color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}
          >
            💡 แนะนำ: <span style={{ color: UI.free }}>{best.name}</span> ว่างมากที่สุด ({freeOf(best)} ช่อง) — แตะเพื่อดู
          </button>
        )}
      </div>

      <FloorBoard floors={floors} selected={selected} onSelect={setSelectedId} slots={resolveSlots(selected, logs, slotMap)} />

      {/* แถบสรุปชั้นที่เลือก (พื้นเข้มตามภาพ UI) */}
      <div style={{ background: UI.navy, borderRadius: '16px', padding: '12px 14px', display: 'grid', gridTemplateColumns: '1fr 1fr', textAlign: 'center', color: '#fff' }}>
        <div>
          <div style={{ fontSize: '13px', color: '#CBD5E1' }}>ชั้นที่กำลังดู :</div>
          <strong style={{ fontSize: '18px', color: UI.yellow }}>{selected.name}</strong>
        </div>
        <div style={{ borderLeft: '1px solid #475569' }}>
          <div style={{ fontSize: '13px', color: '#CBD5E1' }}>จำนวนที่ว่าง :</div>
          <strong style={{ fontSize: '20px', color: free > 0 ? '#34D399' : '#FB7185' }}>
            {free > 0 ? `✓ ว่าง ${free} / ${selected.total} ช่อง` : '🚗 เต็ม'}
          </strong>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontSize: '12px', color: UI.gray }}>
        หน้านี้ดูอย่างเดียว · การเข้า-ออกต้องสแกน QR ประจำชั้น
      </div>
    </div>
  );
}

// ===== หน้าสแกน QR: บันทึกเข้า-ออก (มือถือ) =====
// จำทะเบียนล่าสุดไว้ในเครื่อง (localStorage) สแกนครั้งหน้าขึ้นข้อมูลเดิมทันที
// กันจองซ้ำ: ถ้ารถคันนี้ยังจอดอยู่ (ชั้นไหนก็ได้) จะมีแค่ปุ่ม "แจ้งนำรถออก"
const CAR_CACHE_KEY = 'kbu_parking_last_car';

function readCarCache() {
  try {
    return JSON.parse(localStorage.getItem(CAR_CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

function writeCarCache(data) {
  try {
    localStorage.setItem(CAR_CACHE_KEY, JSON.stringify(data));
  } catch {
    // เบราว์เซอร์บางตัวปิด localStorage ได้ — ข้ามไป
  }
}

export function QrFloorPage({ floor, onSubmitParking, onBackOverview, onCheckCar }) {
  const cached = readCarCache();
  const [raw, setRaw] = useState(cached ? cached.raw : '');
  const [province, setProvince] = useState(cached ? cached.province : '');
  // สถานะรถ: { parked: true/false, floorName } (เริ่มจาก cache แล้วยืนยันกับ DB)
  const [carStatus, setCarStatus] = useState(cached && cached.status ? cached.status : null);
  const [checking, setChecking] = useState(false);
  const [msg, setMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // ต้องมีทั้งทะเบียนและจังหวัด จึงนับเป็นรถ 1 คัน
  const plate = province ? formatPlate(parsePlate(raw), province) : '';

  // ตรวจสถานะล่าสุดของรถคันนี้จาก Supabase ทุกครั้งที่ทะเบียน/จังหวัดครบ
  useEffect(() => {
    let alive = true;
    if (!plate || !onCheckCar) {
      setCarStatus(null);
      return undefined;
    }
    setChecking(true);
    onCheckCar(plate).then((st) => {
      if (!alive) return;
      setChecking(false);
      setCarStatus(st);
    });
    return () => {
      alive = false;
    };
  }, [plate, onCheckCar]);

  if (!floor) {
    return (
      <div style={{ ...card, padding: '18px', display: 'grid', gap: '12px' }}>
        <strong style={{ fontSize: '17px' }}>ไม่พบรหัสชั้นจาก QR Code</strong>
        <button onClick={onBackOverview} style={{ ...card, boxShadow: `3px 3px 0 ${UI.navy}`, background: UI.yellow, padding: '12px', fontWeight: 800, color: UI.navy, cursor: 'pointer' }}>
          ไปหน้าเว็บรวม
        </button>
      </div>
    );
  }

  const free = floor.total - floor.occupied;
  const full = free <= 0;
  const parked = carStatus && carStatus.parked;

  const handleClick = async (action) => {
    if (submitting) return;
    if (!plate) {
      setMsg({ ok: false, text: 'กรุณากรอกทะเบียนให้ครบ และเลือกจังหวัด' });
      return;
    }
    setSubmitting(true);
    const res = await onSubmitParking({ floorId: floor.id, plate, type: 'รถยนต์', action });
    setSubmitting(false);
    if (res.error) {
      setMsg({ ok: false, text: res.error });
      return;
    }
    const status = action === 'IN' ? { parked: true, floorName: floor.name } : { parked: false };
    setCarStatus(status);
    writeCarCache({ raw, province, status, time: Date.now() });
    setMsg({ ok: true, text: res.text });
  };

  // จำทะเบียน/จังหวัดที่พิมพ์ไว้ทันที (สแกนใหม่ไม่ต้องพิมพ์ซ้ำ)
  const updateRaw = (v) => {
    setRaw(v);
    setMsg(null);
    writeCarCache({ ...readCarCache(), raw: v, province, status: null });
  };
  const updateProvince = (p) => {
    setProvince(p);
    setMsg(null);
    writeCarCache({ ...readCarCache(), raw, province: p, status: null });
  };

  const bigBtn = (bg, fg) => ({ ...card, boxShadow: `3px 3px 0 ${UI.navy}`, background: bg, color: fg, padding: '15px', fontWeight: 800, fontSize: '17px', cursor: 'pointer', fontFamily: UI.font });

  return (
    <div style={{ ...card, padding: '16px', display: 'grid', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '13px', fontWeight: 800, background: '#FFF1E6', color: UI.orange, padding: '5px 10px', borderRadius: '999px' }}>
          QR ประจำชั้น {floor.name}
        </span>
        <button onClick={onBackOverview} style={{ background: '#fff', border: `2px solid ${UI.navy}`, borderRadius: '10px', padding: '6px 10px', fontSize: '13px', fontWeight: 700, color: UI.navy, cursor: 'pointer' }}>
          ดูเว็บรวม
        </button>
      </div>

      <div>
        <h2 style={{ margin: 0, fontSize: '26px', color: UI.navy }}>{floor.name}</h2>
        <div style={{ fontSize: '14px', color: UI.gray }}>{floor.sub_label}</div>
        <div style={{ fontSize: '17px', marginTop: '6px', fontWeight: 800, color: full ? UI.busy : UI.free }}>
          {full ? '🚗 ที่จอดเต็มแล้ว' : `✓ ว่าง ${free} ที่ จากทั้งหมด ${floor.total} ที่`}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '8px' }}>
        <strong style={{ fontSize: '15px', color: UI.navy }}>เลขทะเบียนรถ</strong>
        <PlateInput raw={raw} onRaw={updateRaw} autoFocus={!raw} />
      </div>

      <div style={{ display: 'grid', gap: '8px' }}>
        <strong style={{ fontSize: '15px', color: UI.navy }}>จังหวัด</strong>
        <ProvincePicker value={province} onChange={updateProvince} />
      </div>

      {/* สถานะรถคันนี้ (จาก cache + ตรวจกับ DB) */}
      {plate && (
        <div style={{ borderRadius: '12px', padding: '10px 12px', fontSize: '15px', fontWeight: 700, background: parked ? UI.busyBg : UI.freeBg, color: parked ? '#BE123C' : UI.free, border: `2px solid ${parked ? UI.busy : UI.freeFill}` }}>
          {checking ? '⏳ กำลังตรวจสอบสถานะรถ...' : parked ? `🚗 ${plate} จอดอยู่ที่ ${carStatus.floorName || 'อาคารนี้'}` : carStatus ? `✓ ${plate} ยังไม่ได้จอดในอาคาร` : `⚠️ ตรวจสอบสถานะ ${plate} ไม่ได้ (ยังไม่เชื่อมต่อฐานข้อมูล)`}
        </div>
      )}

      {/* รถจอดอยู่แล้ว → มีแค่ปุ่มนำรถออก | ยังไม่จอด → มีแค่ปุ่มเข้าจอด */}
      {parked ? (
        <button disabled={submitting || checking} onClick={() => handleClick('OUT')} style={bigBtn(UI.busy, '#fff')}>
          {submitting ? 'กำลังบันทึก...' : '🚗 แจ้งนำรถออก'}
        </button>
      ) : (
        <button disabled={full || submitting || checking} onClick={() => handleClick('IN')} style={{ ...bigBtn(full ? UI.line : UI.yellow, UI.navy), cursor: full ? 'not-allowed' : 'pointer' }}>
          {submitting ? 'กำลังบันทึก...' : '✓ ยืนยันเข้าจอด'}
        </button>
      )}

      {msg && (
        <div role="status" style={{ padding: '11px 12px', borderRadius: '12px', fontSize: '14px', fontWeight: 700, background: msg.ok ? UI.freeBg : UI.busyBg, color: msg.ok ? UI.free : '#BE123C' }}>
          {msg.ok ? '✓ ' : '⚠️ '}{msg.text}
        </div>
      )}
    </div>
  );
}

// ===== ป๊อปอัปแก้ไขช่องจอด (เจ้าหน้าที่) =====
function SlotEditModal({ slot, busyWork, onClose, onSavePlate, onDelete, onAdd }) {
  const init = splitStoredPlate(slot.plate);
  const [raw, setRaw] = useState(parsePlate(init.raw) ? init.raw : '');
  const [province, setProvince] = useState(init.province);
  // ต้องมีทั้งทะเบียนและจังหวัด จึงนับเป็นรถ 1 คัน
  const plate = province ? formatPlate(parsePlate(raw), province) : '';
  const btn = { ...card, boxShadow: `3px 3px 0 ${UI.navy}`, padding: '12px', fontSize: '15px', fontWeight: 800, color: UI.navy, cursor: busyWork ? 'wait' : 'pointer', fontFamily: UI.font };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(30,42,58,0.55)', display: 'grid', placeItems: 'center', padding: '16px', overflowY: 'auto' }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`แก้ไขช่อง ${slot.code}`}
        onClick={(e) => e.stopPropagation()}
        style={{ ...card, boxShadow: `6px 6px 0 ${UI.orange}`, width: '100%', maxWidth: '420px', padding: '16px', display: 'grid', gap: '12px', fontFamily: UI.font, textAlign: 'left' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: '20px', color: UI.navy, display: 'block' }}>ช่องจอด {slot.code}</strong>
            <span style={{ fontSize: '14px', fontWeight: 700, color: slot.busy ? UI.busy : UI.free }}>
              สถานะ: {slot.busy ? `🚗 ไม่ว่าง · ${slot.plate || 'ไม่ระบุทะเบียน'}` : '✓ ว่าง'}
            </span>
          </div>
          <button onClick={onClose} aria-label="ปิด" style={{ ...card, boxShadow: 'none', borderRadius: '10px', width: '38px', height: '38px', fontSize: '18px', fontWeight: 800, color: UI.navy, cursor: 'pointer' }}>
            ✕
          </button>
        </div>

        <strong style={{ fontSize: '14px', color: UI.navy }}>เลขทะเบียนรถ (ตามจริง)</strong>
        <PlateInput raw={raw} onRaw={setRaw} />
        <ProvincePicker value={province} onChange={setProvince} />

        {slot.busy ? (
          <>
            <button disabled={busyWork || !plate} onClick={() => onSavePlate(plate)} style={{ ...btn, background: UI.yellow, opacity: plate ? 1 : 0.6 }}>
              ✏️ บันทึกทะเบียนที่แก้ไข
            </button>
            <button disabled={busyWork} onClick={onDelete} style={{ ...btn, background: UI.busyBg, color: '#BE123C', borderColor: UI.busy, boxShadow: `3px 3px 0 ${UI.busy}` }}>
              🗑️ ลบข้อมูล / คืนเป็นช่องว่าง
            </button>
          </>
        ) : (
          <button disabled={busyWork || !plate} onClick={() => onAdd(plate)} style={{ ...btn, background: UI.yellow, opacity: plate ? 1 : 0.6 }}>
            🚗 บันทึกว่ามีรถจอดช่องนี้
          </button>
        )}
        <div style={{ fontSize: '12px', color: UI.gray }}>การเปลี่ยนสถานะจะอัปเดตยอดจอดของชั้นนี้ให้ทุกหน้าจอทันที</div>
      </div>
    </div>
  );
}
// ===== หน้าระบบปฏิบัติการเจ้าหน้าที่ =====
// (ล็อกอินผ่าน StaffLoginModal แล้วจึงเข้ามาหน้านี้)
export function StaffPage({ staff, onLogout, floors = [], logs = [], slotMap = {}, onSlotMapChange, onSubmitParking, onEditPlate, onToast, onRequestLogin }) {
  const [selectedId, setSelectedId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busyWork, setBusyWork] = useState(false);

  if (!staff) {
    return (
      <div style={{ ...card, padding: '18px', display: 'grid', gap: '12px', textAlign: 'center' }}>
        <strong style={{ fontSize: '18px' }}>กรุณาลงทะเบียนเจ้าหน้าที่ก่อน</strong>
        <button onClick={onRequestLogin} style={{ ...card, boxShadow: `3px 3px 0 ${UI.navy}`, background: UI.yellow, padding: '12px', fontWeight: 800, fontSize: '16px', color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}>
          🛡️ ลงทะเบียนสำหรับเจ้าหน้าที่
        </button>
      </div>
    );
  }

  const selected = floors.find((f) => f.id === selectedId) || floors[0];
  const slots = selected ? resolveSlots(selected, logs, slotMap) : [];
  const totalSlots = floors.reduce((s, f) => s + f.total, 0);
  const totalFree = totalSlots - floors.reduce((s, f) => s + f.occupied, 0);
  const totalBusy = totalSlots - totalFree;

  const toast = (t) => onToast && onToast(t);
  const replaceSlot = (code, patch) => slots.map((s) => (s.code === code ? { ...s, ...patch } : s));

  // แก้ทะเบียน: จำในหน้าเว็บ + ถ้าช่องนี้ผูกกับรายการใน DB ให้อัปเดตใน Supabase ด้วย
  const savePlate = async (plate) => {
    setBusyWork(true);
    onSlotMapChange(selected.id, replaceSlot(editing.code, { plate }));
    if (editing.logId && onEditPlate) {
      const res = await onEditPlate(editing.logId, plate);
      if (res && res.error) toast('⚠️ ' + res.error);
    }
    setBusyWork(false);
    setEditing(null);
    toast(`แก้ไขทะเบียนช่อง ${editing.code} เป็น ${plate} แล้ว`);
  };

  // ลบ/คืนช่องว่าง: บันทึก "นำรถออก" ลง Supabase (ยอดจอด -1 + เก็บประวัติ)
  const deleteSlot = async () => {
    setBusyWork(true);
    const before = slots;
    onSlotMapChange(selected.id, replaceSlot(editing.code, { busy: false, plate: null, logId: null }));
    // force: เจ้าหน้าที่ลบได้แม้ไม่รู้ทะเบียน (ข้ามการตรวจว่ารถจอดอยู่จริง)
    const res = await onSubmitParking({ floorId: selected.id, plate: editing.plate || `ไม่ระบุ (${editing.code})`, type: 'รถยนต์', action: 'OUT', force: true });
    setBusyWork(false);
    if (res && res.error) {
      onSlotMapChange(selected.id, before);
      toast('⚠️ ' + res.error);
      return;
    }
    setEditing(null);
    toast(`คืนช่อง ${editing.code} เป็นช่องว่างแล้ว`);
  };

  // ช่องว่าง → บันทึกว่ามีรถจอด: บันทึก "เข้าจอด" ลง Supabase (ยอดจอด +1)
  const addCar = async (plate) => {
    setBusyWork(true);
    const before = slots;
    onSlotMapChange(selected.id, replaceSlot(editing.code, { busy: true, plate, logId: null }));
    const res = await onSubmitParking({ floorId: selected.id, plate, type: 'รถยนต์', action: 'IN' });
    setBusyWork(false);
    if (res && res.error) {
      onSlotMapChange(selected.id, before);
      toast('⚠️ ' + res.error);
      return;
    }
    setEditing(null);
    toast(`บันทึกรถ ${plate} ที่ช่อง ${editing.code} แล้ว`);
  };

  const stat = { background: UI.cream, border: `1px solid ${UI.line}`, borderRadius: '12px', padding: '10px', textAlign: 'center' };

  return (
    <div style={{ display: 'grid', gap: '14px' }}>
      {/* ข้อมูลเจ้าหน้าที่ + สรุป */}
      <div style={{ ...card, boxShadow: `4px 4px 0 ${UI.orange}`, padding: '14px', display: 'grid', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <strong style={{ fontSize: '17px' }}><span style={{ color: UI.freeFill }}>●</span> {staff.name}</strong>
          <button onClick={onLogout} style={{ background: UI.busy, color: '#fff', border: `2px solid ${UI.navy}`, borderRadius: '10px', padding: '6px 12px', fontSize: '14px', fontWeight: 800, cursor: 'pointer', fontFamily: UI.font }}>
            ออกเวร
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', borderTop: `1px solid ${UI.line}`, paddingTop: '10px' }}>
          <div style={stat}>
            <div style={{ fontSize: '13px', color: UI.gray }}>ที่ว่างทั้งอาคาร</div>
            <strong style={{ fontSize: '20px', color: UI.free }}>{totalFree} ช่อง</strong>
          </div>
          <div style={stat}>
            <div style={{ fontSize: '13px', color: UI.gray }}>จอดอยู่ทั้งอาคาร</div>
            <strong style={{ fontSize: '20px', color: UI.busy }}>{totalBusy} คัน</strong>
          </div>
        </div>
      </div>

      {selected && (
        <FloorBoard
          floors={floors}
          selected={selected}
          onSelect={setSelectedId}
          slots={slots}
          showPlate
          onSlotClick={setEditing}
        />
      )}

      {editing && (
        <SlotEditModal
          key={editing.code}
          slot={editing}
          busyWork={busyWork}
          onClose={() => !busyWork && setEditing(null)}
          onSavePlate={savePlate}
          onDelete={deleteSlot}
          onAdd={addCar}
        />
      )}
    </div>
  );
}
