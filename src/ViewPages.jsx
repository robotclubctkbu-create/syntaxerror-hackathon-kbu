import { useEffect, useRef, useState } from 'react';
import { STAFF_USERS } from './data';

export const UI = {
  navy: '#1E2A3A',
  cream: '#FAF6EF',
  orange: '#E8590C',
  yellow: '#FACC15',
  free: '#059669',
  freeFill: '#10B981',
  busy: '#E11D48',
  busyBg: '#FFE4E6',
  freeBg: '#D1FAE5',
  gray: '#5B6573',
  line: '#D9DEE5',
  font: "'Kanit', 'Leelawadee UI', 'Segoe UI', sans-serif",
};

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
          KBU PARKING
        </span>
      </div>

      <div style={{ ...card, width: '100%', maxWidth: '300px', padding: '14px', background: '#FFF8EE' }}>
        <svg viewBox="0 0 260 170" width="100%" role="img" aria-label="ภาพอาคารจอดรถ">
          <rect x="60" y="30" width="120" height="120" rx="10" fill="#fff" stroke={UI.navy} strokeWidth="4" />
          <rect x="70" y="12" width="100" height="26" rx="8" fill={UI.orange} stroke={UI.navy} strokeWidth="3" />
          <text x="120" y="30" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff" fontFamily="Kanit, sans-serif">Parking</text>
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
        เข้าสู่อาคารจอดรถ →
      </button>
      <button
        onClick={onOpenStaff}
        style={{ ...card, boxShadow: `3px 3px 0 ${UI.navy}`, width: '100%', maxWidth: '380px', borderRadius: '16px', padding: '12px', fontSize: '15px', fontWeight: 700, color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}
      >
        ลงทะเบียนสำหรับเจ้าหน้าที่
      </button>
    </div>
  );
}

// ===== ป๊อปอัปลงทะเบียนเจ้าหน้าที่ =====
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
          <span style={{ width: '40px', height: '40px', borderRadius: '10px', background: UI.navy, display: 'grid', placeItems: 'center' }}>
            {/* ไอคอนโล่ (SVG แทนอิโมจิ) */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={UI.yellow} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z" />
              <path d="M8.5 12l2.5 2.5 4.5-5" />
            </svg>
          </span>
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
          {err && <div style={{ color: UI.busy, fontSize: '13px', fontWeight: 700 }}>{err}</div>}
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

export function parsePlate(raw) {
  const s = String(raw || '').replace(/[\s\-.]/g, '');
  const m = s.match(/^(\d?)([ก-ฮ]{0,2})(\d{0,4})$/);
  if (!m) return null;
  const [, lead, letters, num] = m;
  if (!letters && num) return null;
  return { lead, letters, num };
}

export function formatPlate(p, province) {
  if (!p || !p.letters || !p.num) return '';
  return `${p.lead}${p.letters} ${p.num}${province ? ' ' + province : ''}`;
}

export function splitStoredPlate(stored) {
  const text = String(stored || '').trim();
  const province = PROVINCES.find((pv) => text.endsWith(pv)) || '';
  const head = province ? text.slice(0, -province.length) : text;
  return { raw: head.replace(/\s/g, ''), province };
}

// ช่องกรอกทะเบียนแบบ OTP: 7 ช่อง เส้นทึบทุกช่อง พิมพ์แล้วเลื่อนไปช่องถัดไปทีละช่อง
// คลิกช่องไหนเคอร์เซอร์จะไปช่องนั้น แก้/ลบจากตรงนั้นได้ (Backspace ที่ช่องว่างจะถอยกลับ 1 ช่อง)
// พิมพ์อักษรก่อนก็ได้ (ป้ายเก่า/ป้ายประมูล เช่น กข99) ระบบตรวจรูปแบบรวมด้วย parsePlate
const PLATE_CELLS = 7;
const isPlateChar = (c) => /^[0-9ก-ฮ]$/.test(c);

export function PlateInput({ raw, onRaw, autoFocus }) {
  const [cells, setCells] = useState(() => {
    const a = Array(PLATE_CELLS).fill('');
    [...String(raw || '')].filter(isPlateChar).slice(0, PLATE_CELLS).forEach((c, i) => { a[i] = c; });
    return a;
  });
  const [focusIdx, setFocusIdx] = useState(-1);
  const refs = useRef([]);

  // เปิดมาแล้วโฟกัสช่องที่ 1 เสมอ
  useEffect(() => {
    if (autoFocus && refs.current[0]) refs.current[0].focus();
  }, [autoFocus]);

  const focusAt = (i) => {
    const el = refs.current[Math.max(0, Math.min(PLATE_CELLS - 1, i))];
    if (el) {
      el.focus();
      el.select();
    }
  };

  const commit = (next) => {
    setCells(next);
    onRaw(next.join(''));
  };

  const handleChange = (i, value) => {
    const chars = [...value].filter(isPlateChar);
    const next = [...cells];
    if (chars.length === 0) {
      next[i] = '';
      commit(next);
      return;
    }
    // พิมพ์ทับตัวเดิม → ใช้ตัวใหม่ | วางหลายตัว → ใส่ต่อจากช่องนี้ไปเรื่อยๆ
    const typed = chars.length > 1 && cells[i] && chars[0] === cells[i] ? chars.slice(1) : chars;
    let pos = i;
    for (const c of typed) {
      if (pos >= PLATE_CELLS) break;
      next[pos] = c;
      pos++;
    }
    commit(next);
    if (pos < PLATE_CELLS) focusAt(pos);
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !cells[i] && i > 0) {
      e.preventDefault();
      const next = [...cells];
      next[i - 1] = '';
      commit(next);
      focusAt(i - 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusAt(i + 1);
    }
  };

  const joined = cells.join('');
  const invalid = joined.length > 0 && !parsePlate(joined);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', width: '100%' }}>
        {cells.map((ch, i) => {
          const isActive = i === focusIdx;
          return (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={ch}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={(e) => {
                setFocusIdx(i);
                e.target.select();
              }}
              onBlur={() => setFocusIdx((f) => (f === i ? -1 : f))}
              autoComplete="off"
              aria-label={`ทะเบียนช่องที่ ${i + 1}`}
              style={{
                flex: '1 1 0',
                width: 0,
                minWidth: 0,
                maxWidth: '46px',
                height: '54px',
                padding: 0,
                boxSizing: 'border-box',
                textAlign: 'center',
                fontSize: '20px',
                lineHeight: '50px',
                fontWeight: 600,
                color: UI.navy,
                caretColor: UI.orange,
                borderRadius: '10px',
                outline: 'none',
                background: isActive ? '#FFF7E0' : ch ? '#fff' : UI.cream,
                border: `2px solid ${isActive ? UI.orange : ch ? UI.navy : '#C9D1DB'}`,
                boxShadow: isActive ? '0 0 0 3px rgba(232,89,12,0.25)' : 'none',
              }}
            />
          );
        })}
      </div>
      <div style={{ fontSize: '12px', color: invalid ? UI.busy : UI.gray, marginTop: '6px', textAlign: 'center' }}>
        {invalid
          ? 'รูปแบบทะเบียนไม่ถูกต้อง (เลข 0–1 ตัว + อักษร 1–2 ตัว + เลข 1–4 ตัว)'
          : 'ตัวอย่าง 1กข1234 · ป้ายเก่า/ป้ายประมูล เช่น กข99 · แตะช่องเพื่อแก้ไข'}
      </div>
    </div>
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
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="พิมพ์ค้นหาจังหวัด" autoFocus style={{ ...inputStyle, border: `1px solid ${UI.line}`, padding: '10px 12px' }} />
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

// ===== สร้างรายการช่องของชั้น (ใช้ข้อมูลจริงจาก DB หรือ fallback ถ้ายังไม่โหลด) =====
export function getFloorSlots(floor, slotsByFloor = {}) {
  const dbSlots = slotsByFloor[floor.id];
  if (dbSlots && dbSlots.length > 0) return dbSlots;

  const total = Math.max(0, floor.total);
  const half = Math.ceil(total / 2);
  const tag = floor.id.replace(/^F/, '');
  return Array.from({ length: total }, (_, i) => ({
    id: `${floor.id}:${i < half ? `${tag}-A${i + 1}` : `${tag}-B${i - half + 1}`}`,
    floorId: floor.id,
    code: i < half ? `${tag}-A${i + 1}` : `${tag}-B${i - half + 1}`,
    sortIndex: i,
    busy: i < floor.occupied,
    plate: null,
    logId: null,
  }));
}

function Slot({ slot, showPlate, selected, onClick }) {
  const c = slot.busy
    ? { bg: UI.busyBg, line: UI.busy, text: '#BE123C' }
    : selected
      ? { bg: '#FEF08A', line: UI.navy, text: UI.navy }
      : { bg: UI.freeBg, line: UI.freeFill, text: UI.free };
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={`${slot.code} ${slot.busy ? 'ไม่ว่าง' : 'ว่าง'}`}
      style={{
        border: `2px solid ${c.line}`,
        background: c.bg,
        borderRadius: '12px',
        padding: '7px 10px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: '1px',
        minWidth: 0,
        minHeight: '46px',
        height: 'auto',
        width: '100%',
        boxSizing: 'border-box',
        textAlign: 'left',
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: selected ? `3px 3px 0 ${UI.navy}` : onClick ? `2px 2px 0 ${c.line}` : 'none',
        fontFamily: UI.font,
      }}
    >
      <strong style={{ fontSize: '15px', color: UI.navy, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{slot.code}</strong>
      <span style={{ fontSize: '13px', fontWeight: 700, color: c.text, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
        {slot.busy ? '✕ ไม่ว่าง' : selected ? '● เลือกอยู่' : '✓ ว่าง'}
      </span>
      {showPlate && slot.busy && (
        <span style={{ fontSize: '11px', fontWeight: 600, color: c.text, lineHeight: 1.25, overflowWrap: 'anywhere' }}>{slot.plate || 'ไม่ระบุทะเบียน'}</span>
      )}
    </Tag>
  );
}

const freeOf = (f, slots) => (slots && slots.length > 0 ? slots.filter((s) => !s.busy).length : f.total - f.occupied);

// ===== ผังช่องจอด (แถว A | เลนกลางแถบเดียวยาวตลอด | แถว B) =====
// เลื่อนได้เฉพาะส่วนนี้ หน้าเว็บทั้งหน้าพอดีจอมือถือ จึงไม่แย่งการเลื่อนกัน
function SlotMap({ slots, renderSlot }) {
  const half = Math.ceil(slots.length / 2);
  const left = slots.slice(0, half);
  const right = slots.slice(half);
  const rows = Math.max(left.length, right.length, 1);
  const cols = '1fr 44px 1fr';

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: cols, gap: '6px', fontSize: '13px', fontWeight: 700, textAlign: 'center' }}>
        <div style={{ border: `2px solid ${UI.line}`, borderRadius: '10px', padding: '5px' }}>แถวซ้าย (A)</div>
        <div style={{ background: UI.navy, color: '#fff', borderRadius: '10px', padding: '5px 0', fontSize: '12px' }}>เลน</div>
        <div style={{ border: `2px solid ${UI.line}`, borderRadius: '10px', padding: '5px' }}>แถวขวา (B)</div>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch', paddingRight: '2px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: cols, columnGap: '6px', rowGap: '6px' }}>
          {/* เลนกลาง: แถบเดียวยาวตลอดทุกแถว + เส้นประกลางถนน */}
          <div
            aria-hidden="true"
            style={{
              gridColumn: 2,
              gridRow: `1 / span ${rows}`,
              borderRadius: '10px',
              background: `repeating-linear-gradient(to bottom, ${UI.yellow} 0 14px, transparent 14px 28px) center / 3px 100% no-repeat, #E9ECF1`,
            }}
          />
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} style={{ display: 'contents' }}>
              <div style={{ gridColumn: 1, gridRow: i + 1, minWidth: 0 }}>{left[i] ? renderSlot(left[i]) : null}</div>
              <div style={{ gridColumn: 3, gridRow: i + 1, minWidth: 0 }}>{right[i] ? renderSlot(right[i]) : null}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===== ส่วนกลาง: เลือกชั้น + ผังช่องจอด =====
function FloorBoard({ floors, selected, onSelect, slots, showPlate = false, onSlotClick, badgeText }) {
  const clickFor = (s) => (onSlotClick ? () => onSlotClick(s) : undefined);
  const currentFree = freeOf(selected, slots);

  return (
    <>
      <div style={{ ...card, padding: '12px', display: 'grid', gap: '8px', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <strong style={{ fontSize: '17px', color: UI.navy }}>{selected.name} · {selected.sub_label}</strong>
          <span style={{ background: UI.navy, color: '#fff', borderRadius: '10px', padding: '3px 10px', fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap' }}>
            ว่าง {currentFree} / {selected.total}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
          {floors.map((f) => {
            const active = f.id === selected.id;
            const fFree = f.total - f.occupied;
            const full = fFree <= 0;
            return (
              <button
                key={f.id}
                onClick={() => onSelect(f.id)}
                aria-pressed={active}
                style={{
                  background: active ? UI.orange : '#fff',
                  color: active ? '#fff' : UI.navy,
                  border: `2px solid ${active ? UI.navy : UI.line}`,
                  boxShadow: active ? `2px 2px 0 ${UI.navy}` : 'none',
                  borderRadius: '10px',
                  padding: '5px 2px',
                  cursor: 'pointer',
                  fontFamily: UI.font,
                }}
              >
                <div style={{ fontSize: '15px', fontWeight: 700, lineHeight: 1.2 }}>{f.name}</div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: active ? '#fff' : full ? UI.busy : UI.free }}>
                  {full ? '✕ เต็ม' : `✓ ว่าง ${fFree}`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* การ์ดผังช่องจอด: ยืดเต็มพื้นที่ที่เหลือของจอ และเลื่อนได้เฉพาะในการ์ดนี้ */}
      <div style={{ ...card, padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minHeight: '150px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: UI.gray, border: `1px solid ${UI.line}`, background: '#F6F7F9', borderRadius: '8px', padding: '3px 10px' }}>
            {badgeText || (onSlotClick ? 'แตะช่องเพื่อแก้ไข / ลบ' : 'โหมดดูที่ว่าง (View-Only)')}
          </span>
          <div style={{ display: 'flex', gap: '12px', fontSize: '13px', fontWeight: 700 }}>
            <span style={{ color: UI.free }}>✓ ว่าง</span>
            <span style={{ color: UI.busy }}>✕ ไม่ว่าง</span>
          </div>
        </div>
        <SlotMap slots={slots} renderSlot={(s) => <Slot slot={s} showPlate={showPlate} onClick={clickFor(s)} />} />
      </div>
    </>
  );
}

// ===== หน้าหลักนักศึกษา: ดูที่ว่างแต่ละชั้น (ดูอย่างเดียว) =====
export function OverviewPage({ floors, slotsByFloor = {}, isLiveDb }) {
  const [selectedId, setSelectedId] = useState(null);

  const totalSlots = floors.reduce((s, f) => s + f.total, 0);
  const totalFree = totalSlots - floors.reduce((s, f) => s + f.occupied, 0);
  const selected = floors.find((f) => f.id === selectedId) || floors[0];
  const best = floors.reduce((a, f) => (f.total - f.occupied > a.total - a.occupied ? f : a), floors[0]);

  if (!selected) return null;
  const selectedSlots = getFloorSlots(selected, slotsByFloor);
  const free = freeOf(selected, selectedSlots);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minHeight: 0 }}>
      <div style={{ ...card, padding: '10px 14px', display: 'grid', gap: '8px', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '15px', color: UI.gray, fontWeight: 600 }}>
            ว่างทั้งอาคาร <strong style={{ fontSize: '28px', color: UI.navy }}>{totalFree}</strong> / {totalSlots} ช่อง
          </div>
          <span style={{ fontSize: '12px', fontWeight: 600, color: isLiveDb ? UI.free : UI.gray }}>
            {isLiveDb ? '● อัปเดตสด' : '○ ข้อมูลตัวอย่าง'}
          </span>
        </div>
        {best && best.total - best.occupied > 0 && (
          <button
            onClick={() => setSelectedId(best.id)}
            style={{ background: '#ECFDF5', border: `2px solid ${UI.free}`, borderRadius: '10px', padding: '7px 10px', textAlign: 'left', fontSize: '14px', fontWeight: 600, color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}
          >
            แนะนำ: <span style={{ color: UI.free }}>{best.name}</span> ว่างมากที่สุด ({best.total - best.occupied} ช่อง) — แตะเพื่อดู
          </button>
        )}
      </div>

      <FloorBoard floors={floors} selected={selected} onSelect={setSelectedId} slots={selectedSlots} />

      <div style={{ background: UI.navy, borderRadius: '14px', padding: '8px 12px', display: 'grid', gridTemplateColumns: '1fr 1fr', textAlign: 'center', color: '#fff', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: '12px', color: '#CBD5E1' }}>ชั้นที่กำลังดู</div>
          <strong style={{ fontSize: '17px', color: UI.yellow }}>{selected.name}</strong>
        </div>
        <div style={{ borderLeft: '1px solid #475569' }}>
          <div style={{ fontSize: '12px', color: '#CBD5E1' }}>จำนวนที่ว่าง</div>
          <strong style={{ fontSize: '17px', color: free > 0 ? '#34D399' : '#FB7185' }}>
            {free > 0 ? `✓ ${free} / ${selected.total} ช่อง` : '✕ เต็ม'}
          </strong>
        </div>
      </div>
    </div>
  );
}

// ===== หน้าสแกน QR: บันทึกเข้า-ออก + เลือกช่องจอดจริง =====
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
    // ignore
  }
}

// step: เลือกช่องก่อน (selectedSlotCode ว่าง) → กรอกทะเบียน | EXIT_MODE = รถจอดอยู่แล้ว แจ้งนำออก
export const QR_EXIT_MODE = '__EXIT__';

export function QrFloorPage({ floor, slots = [], onSubmitParking, onBackOverview, onCheckCar, selectedSlotCode = '', onSelectSlot }) {
  const cached = readCarCache();
  const [raw, setRaw] = useState(cached ? cached.raw : '');
  const [province, setProvince] = useState(cached ? cached.province : '');
  const [carStatus, setCarStatus] = useState(cached && cached.status ? cached.status : null);
  const [checking, setChecking] = useState(false);
  const [msg, setMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const plate = province ? formatPlate(parsePlate(raw), province) : '';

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

  // ล้างช่องที่เลือกถ้ามีคนอื่นกดจองช่องนั้นตัดหน้าไปก่อน
  useEffect(() => {
    if (!selectedSlotCode) return;
    const found = slots.find((s) => s.code === selectedSlotCode);
    if (selectedSlotCode === QR_EXIT_MODE) return;
    if (slots.length > 0 && (!found || found.busy)) {
      onSelectSlot('');
    }
  }, [slots, selectedSlotCode, onSelectSlot]);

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

  const displaySlots = slots.length > 0 ? slots : getFloorSlots(floor);
  const free = freeOf(floor, displaySlots);
  const full = free <= 0;
  const parked = carStatus && carStatus.parked;


  const handleClick = async (action) => {
    if (submitting) return;
    if (!plate) {
      setMsg({ ok: false, text: 'กรุณากรอกทะเบียนให้ครบ และเลือกจังหวัด' });
      return;
    }
    if (action === 'IN' && !selectedSlotCode) {
      setMsg({ ok: false, text: 'กรุณาแตะเลือกช่องจอดที่ว่างด้านล่างก่อนกดยืนยัน' });
      return;
    }
    setSubmitting(true);
    const res = await onSubmitParking({
      floorId: floor.id,
      slotCode: action === 'IN' ? selectedSlotCode : carStatus?.slotCode || null,
      plate,
      type: 'รถยนต์',
      action,
    });
    setSubmitting(false);

    if (res.error) {
      setMsg({ ok: false, text: res.error });
      return;
    }

    const status =
      action === 'IN'
        ? { parked: true, floorId: floor.id, floorName: floor.name, slotCode: res.slotCode || selectedSlotCode }
        : { parked: false };
    setCarStatus(status);
    if (action === 'IN' || action === 'OUT') onSelectSlot('');
    writeCarCache({ raw, province, status, time: Date.now() });
    setMsg({ ok: true, text: res.text });
  };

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

  const bigBtn = (bg, fg) => ({
    ...card,
    boxShadow: `3px 3px 0 ${UI.navy}`,
    background: bg,
    color: fg,
    padding: '15px',
    fontWeight: 800,
    fontSize: '17px',
    cursor: 'pointer',
    fontFamily: UI.font,
  });

  const exitMode = selectedSlotCode === QR_EXIT_MODE;
  // ขั้นที่ 1 = เลือกช่องจอด | ขั้นที่ 2 = กรอกทะเบียน (รถที่จอดอยู่แล้วข้ามไปขั้น 2 เพื่อนำรถออก)
  const step = selectedSlotCode || parked ? 'form' : 'pick';

  const statusBox = plate && (
    <div style={{ borderRadius: '12px', padding: '10px 12px', fontSize: '15px', fontWeight: 600, background: parked ? UI.busyBg : UI.freeBg, color: parked ? '#BE123C' : UI.free, border: `2px solid ${parked ? UI.busy : UI.freeFill}` }}>
      {checking
        ? 'กำลังตรวจสอบสถานะรถ...'
        : parked
          ? `${plate} จอดอยู่ที่ ${carStatus.floorName || 'อาคารนี้'}${carStatus.slotCode ? ` ช่อง ${carStatus.slotCode}` : ''}`
          : carStatus
            ? exitMode
              ? `ไม่พบว่า ${plate} จอดอยู่ในอาคาร`
              : `✓ ${plate} พร้อมเข้าจอด`
            : `ตรวจสอบสถานะ ${plate} ไม่ได้`}
    </div>
  );

  // ===== ขั้นที่ 1: เลือกช่องจอด =====
  if (step === 'pick') {
    return (
      <div style={{ ...card, padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minHeight: 0 }}>
        <div style={{ flexShrink: 0 }}>
          <span style={{ fontSize: '13px', fontWeight: 700, background: '#FFF1E6', color: UI.orange, padding: '5px 10px', borderRadius: '999px' }}>
            ขั้นที่ 1 จาก 2 · เลือกช่องจอด
          </span>
          <h2 style={{ margin: '6px 0 0', fontSize: '22px', color: UI.navy }}>{floor.name}</h2>
          <div style={{ fontSize: '14px', color: UI.gray }}>{floor.sub_label}</div>
          <div style={{ fontSize: '17px', marginTop: '6px', fontWeight: 700, color: full ? UI.busy : UI.free }}>
            {full ? '✕ ที่จอดเต็มแล้ว' : `✓ ว่าง ${free} ที่ จากทั้งหมด ${floor.total} ที่`}
          </div>
        </div>

        <div style={{ background: UI.cream, border: `2px solid ${UI.navy}`, borderRadius: '16px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minHeight: '150px' }}>
          <strong style={{ fontSize: '15px', color: UI.navy }}>แตะเลือกช่องจอดที่ว่าง</strong>
          <SlotMap slots={displaySlots} renderSlot={(s) => <Slot slot={s} onClick={s.busy ? undefined : () => onSelectSlot(s.code)} />} />
        </div>

        <button onClick={() => onSelectSlot(QR_EXIT_MODE)} style={{ flexShrink: 0, background: '#fff', border: `2px solid ${UI.navy}`, borderRadius: '12px', padding: '12px', fontSize: '15px', fontWeight: 700, color: UI.navy, cursor: 'pointer' }}>
          รถจอดอยู่แล้ว? แจ้งนำรถออก
        </button>
      </div>
    );
  }

  // ===== ขั้นที่ 2: กรอกทะเบียน =====
  return (
    <div style={{ ...card, padding: '16px', display: 'grid', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '13px', fontWeight: 700, background: '#FFF1E6', color: UI.orange, padding: '5px 10px', borderRadius: '999px' }}>
          {parked || exitMode ? 'แจ้งนำรถออก' : 'ขั้นที่ 2 จาก 2 · กรอกทะเบียนรถ'}
        </span>
        <span style={{ fontSize: '14px', color: UI.gray }}>{floor.name}</span>
      </div>

      {!parked && !exitMode && (
        <div style={{ background: UI.freeBg, border: `2px solid ${UI.freeFill}`, borderRadius: '14px', padding: '12px', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', color: UI.free, fontWeight: 600 }}>ช่องจอดที่เลือก</div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: UI.navy, lineHeight: 1.2 }}>{selectedSlotCode}</div>
          <div style={{ fontSize: '12px', color: UI.gray }}>เลือกผิด? กดปุ่มย้อนกลับมุมซ้ายบน</div>
        </div>
      )}

      <div style={{ display: 'grid', gap: '8px' }}>
        <strong style={{ fontSize: '15px', color: UI.navy }}>เลขทะเบียนรถ</strong>
        <PlateInput raw={raw} onRaw={updateRaw} autoFocus={!raw} />
      </div>

      <div style={{ display: 'grid', gap: '8px' }}>
        <strong style={{ fontSize: '15px', color: UI.navy }}>จังหวัด</strong>
        <ProvincePicker value={province} onChange={updateProvince} />
      </div>

      {statusBox}

      {parked ? (
        <button disabled={submitting || checking} onClick={() => handleClick('OUT')} style={bigBtn(UI.busy, '#fff')}>
          {submitting ? 'กำลังบันทึก...' : `แจ้งนำรถออก${carStatus.slotCode ? ` (ช่อง ${carStatus.slotCode})` : ''}`}
        </button>
      ) : exitMode ? (
        <button onClick={() => onSelectSlot('')} style={bigBtn(UI.yellow, UI.navy)}>
          ไปเลือกช่องจอดเพื่อเข้าจอด
        </button>
      ) : (
        <button
          disabled={full || submitting || checking || !plate}
          onClick={() => handleClick('IN')}
          style={{ ...bigBtn(full || !plate ? UI.line : UI.yellow, UI.navy), cursor: full || !plate ? 'not-allowed' : 'pointer' }}
        >
          {submitting ? 'กำลังบันทึก...' : `✓ ยืนยันเข้าจอดช่อง ${selectedSlotCode}`}
        </button>
      )}

      {msg && (
        <div role="status" style={{ padding: '11px 12px', borderRadius: '12px', fontSize: '14px', fontWeight: 600, background: msg.ok ? UI.freeBg : UI.busyBg, color: msg.ok ? UI.free : '#BE123C' }}>
          {msg.ok ? '✓ ' : ''}{msg.text}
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
              สถานะ: {slot.busy ? `ไม่ว่าง · ${slot.plate || 'ไม่ระบุทะเบียน'}` : '✓ ว่าง'}
            </span>
          </div>
          <button onClick={onClose} aria-label="ปิด" style={{ ...card, boxShadow: 'none', borderRadius: '10px', width: '38px', height: '38px', fontSize: '18px', fontWeight: 800, color: UI.navy, cursor: 'pointer' }}>
            ✕
          </button>
        </div>

        <strong style={{ fontSize: '14px', color: UI.navy }}>เลขทะเบียนรถ (ตามจริง)</strong>
        <PlateInput raw={raw} onRaw={setRaw} autoFocus />
        <ProvincePicker value={province} onChange={setProvince} />

        {slot.busy ? (
          <>
            <button disabled={busyWork || !plate} onClick={() => onSavePlate(plate)} style={{ ...btn, background: UI.yellow, opacity: plate ? 1 : 0.6 }}>
              บันทึกทะเบียนที่แก้ไข
            </button>
            <button disabled={busyWork} onClick={onDelete} style={{ ...btn, background: UI.busyBg, color: '#BE123C', borderColor: UI.busy, boxShadow: `3px 3px 0 ${UI.busy}` }}>
              ลบข้อมูล / คืนเป็นช่องว่าง
            </button>
          </>
        ) : (
          <button disabled={busyWork || !plate} onClick={() => onAdd(plate)} style={{ ...btn, background: UI.yellow, opacity: plate ? 1 : 0.6 }}>
            บันทึกว่ามีรถจอดช่องนี้
          </button>
        )}
        <div style={{ fontSize: '12px', color: UI.gray }}>การเปลี่ยนสถานะจะอัปเดตลงฐานข้อมูลและซิงก์ทุกหน้าจอทันที</div>
      </div>
    </div>
  );
}

// ===== หน้าระบบปฏิบัติการเจ้าหน้าที่ =====
export function StaffPage({ staff, onLogout, floors = [], slotsByFloor = {}, onSubmitParking, onEditSlotPlate, onToast, onRequestLogin }) {
  const [selectedId, setSelectedId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busyWork, setBusyWork] = useState(false);

  if (!staff) {
    return (
      <div style={{ ...card, padding: '18px', display: 'grid', gap: '12px', textAlign: 'center' }}>
        <strong style={{ fontSize: '18px' }}>กรุณาลงทะเบียนเจ้าหน้าที่ก่อน</strong>
        <button onClick={onRequestLogin} style={{ ...card, boxShadow: `3px 3px 0 ${UI.navy}`, background: UI.yellow, padding: '12px', fontWeight: 800, fontSize: '16px', color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}>
          ลงทะเบียนสำหรับเจ้าหน้าที่
        </button>
      </div>
    );
  }

  const selected = floors.find((f) => f.id === selectedId) || floors[0];
  const slots = selected ? getFloorSlots(selected, slotsByFloor) : [];
  const totalSlots = floors.reduce((s, f) => s + f.total, 0);
  const totalFree = totalSlots - floors.reduce((s, f) => s + f.occupied, 0);
  const totalBusy = totalSlots - totalFree;

  const toast = (t) => onToast && onToast(t);

  const savePlate = async (plate) => {
    setBusyWork(true);
    const res = await onEditSlotPlate(selected.id, editing.code, editing.logId, plate);
    setBusyWork(false);
    if (res && res.error) {
      toast('' + res.error);
      return;
    }
    setEditing(null);
    toast(`แก้ไขทะเบียนช่อง ${editing.code} เป็น ${plate} แล้ว`);
  };

  const deleteSlot = async () => {
    setBusyWork(true);
    const res = await onSubmitParking({
      floorId: selected.id,
      slotCode: editing.code,
      plate: editing.plate || `ไม่ระบุ (${editing.code})`,
      type: 'รถยนต์',
      action: 'OUT',
      force: true,
    });
    setBusyWork(false);
    if (res && res.error) {
      toast('' + res.error);
      return;
    }
    setEditing(null);
    toast(`คืนช่อง ${editing.code} เป็นช่องว่างแล้ว`);
  };

  const addCar = async (plate) => {
    setBusyWork(true);
    const res = await onSubmitParking({
      floorId: selected.id,
      slotCode: editing.code,
      plate,
      type: 'รถยนต์',
      action: 'IN',
    });
    setBusyWork(false);
    if (res && res.error) {
      toast('' + res.error);
      return;
    }
    setEditing(null);
    toast(`บันทึกรถ ${plate} ที่ช่อง ${editing.code} แล้ว`);
  };

  const stat = { background: UI.cream, border: `1px solid ${UI.line}`, borderRadius: '12px', padding: '6px 8px', textAlign: 'center' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minHeight: 0 }}>
      <div style={{ ...card, boxShadow: `4px 4px 0 ${UI.orange}`, padding: '10px 12px', display: 'grid', gap: '8px', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <strong style={{ fontSize: '17px' }}><span style={{ color: UI.freeFill }}>●</span> {staff.name}</strong>
          <button onClick={onLogout} style={{ background: UI.busy, color: '#fff', border: `2px solid ${UI.navy}`, borderRadius: '10px', padding: '6px 12px', fontSize: '14px', fontWeight: 800, cursor: 'pointer', fontFamily: UI.font }}>
            ออกเวร
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div style={stat}>
            <span style={{ fontSize: '12px', color: UI.gray }}>ที่ว่างทั้งอาคาร </span>
            <strong style={{ fontSize: '17px', color: UI.free }}>{totalFree} ช่อง</strong>
          </div>
          <div style={stat}>
            <span style={{ fontSize: '12px', color: UI.gray }}>จอดอยู่ </span>
            <strong style={{ fontSize: '17px', color: UI.busy }}>{totalBusy} คัน</strong>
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