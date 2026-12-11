import { useState } from 'react';
import { SHIFTS, STAFF_USERS } from './data';

// ===== ธีมสี (ใช้ร่วมกันทั้งหน้า) =====
// ว่าง = น้ำเงิน + ✓ + คำว่า "ว่าง" | ไม่ว่าง = ส้มเข้ม + 🚗 + คำว่า "ไม่ว่าง"
// (ไม่ใช้เขียว-แดง เพื่อให้คนตาบอดสีแยกออก — ชุดสี Okabe-Ito)
export const UI = {
  navy: '#1E2A3A',
  cream: '#FAF6EF',
  orange: '#E8590C',
  yellow: '#FACC15',
  free: '#0072B2',
  freeBg: '#E6F1F8',
  busy: '#D55E00',
  busyBg: '#FBE3D6',
  gray: '#5B6573',
  line: '#D9DEE5',
  font: "'Prompt', 'Leelawadee UI', 'Segoe UI', sans-serif",
};

// การ์ดขอบดำ + เงาทึบ (ตามสไตล์ทีม UI)
const card = {
  background: '#ffffff',
  border: `2px solid ${UI.navy}`,
  borderRadius: '20px',
  boxShadow: `4px 4px 0 ${UI.navy}`,
};

// ===== หน้าแรก: อาคารจอดรถหลัก =====
export function LandingPage({ onEnter, onOpenStaff }) {
  return (
    <div style={{ display: 'grid', gap: '18px', justifyItems: 'center', textAlign: 'center', padding: '28px 6px' }}>
      <div>
        <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, color: UI.navy }}>อาคารจอดรถหลัก</h1>
        <div style={{ fontSize: '18px', fontWeight: 700, color: UI.orange }}>(KBU Smart Parking)</div>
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
              <circle cx="86" cy={y + 8} r="3.5" fill={UI.free} />
              <circle cx="98" cy={y + 8} r="3.5" fill={UI.busy} />
              <rect x="110" y={y + 5} width="46" height="6" rx="3" fill="#FDBA74" />
            </g>
          ))}
          <rect x="102" y="122" width="36" height="28" rx="4" fill={UI.navy} />
          <rect x="20" y="150" width="220" height="10" rx="5" fill={UI.navy} />
          <rect x="22" y="124" width="46" height="18" rx="6" fill={UI.orange} stroke={UI.navy} strokeWidth="2.5" />
          <circle cx="32" cy="144" r="5" fill={UI.navy} />
          <circle cx="58" cy="144" r="5" fill={UI.navy} />
          <circle cx="218" cy="26" r="9" fill={UI.yellow} />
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
        style={{ width: '100%', maxWidth: '380px', background: '#fff', border: `2px solid ${UI.navy}`, borderRadius: '16px', padding: '12px', fontSize: '15px', fontWeight: 700, color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}
      >
        🛡️ ลงทะเบียนสำหรับเจ้าหน้าที่
      </button>
    </div>
  );
}

// ===== สร้างผังช่องจอดจาก "จำนวนคัน" =====
// Database เก็บแค่ total/occupied ต่อโซน จึงสุ่มลำดับช่องแบบคงที่ (seed จากรหัสโซน)
// แล้วระบาย occupied ช่องแรกเป็น "ไม่ว่าง" → รถเข้า +1 จะมีช่องเปลี่ยนสีเพิ่มทีละ 1 ช่อง
// จุดเชื่อมต่อ Supabase (อนาคต): ถ้ามีตาราง slots รายช่อง ให้ใช้ข้อมูลจริงแทนฟังก์ชันนี้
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

function buildSlots(floor) {
  const total = Math.max(0, floor.total);
  const used = Math.min(Math.max(0, floor.occupied), total);
  const busySet = new Set(seedOrder(floor.id, total).slice(0, used));
  const half = Math.ceil(total / 2);
  const tag = floor.id.replace(/^F/, '');
  const slots = Array.from({ length: total }, (_, i) => ({
    code: i < half ? `${tag}-A${i + 1}` : `${tag}-B${i - half + 1}`,
    busy: busySet.has(i),
  }));
  return { left: slots.slice(0, half), right: slots.slice(half) };
}

// ช่องจอด 1 ช่อง: สี + ไอคอน + ข้อความ
function Slot({ slot }) {
  return (
    <div
      aria-label={`${slot.code} ${slot.busy ? 'ไม่ว่าง' : 'ว่าง'}`}
      style={{
        border: `2px solid ${slot.busy ? UI.busy : UI.free}`,
        background: slot.busy ? UI.busyBg : '#fff',
        borderRadius: '12px',
        padding: '8px 10px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '6px',
        minHeight: '44px',
      }}
    >
      <strong style={{ fontSize: '15px', color: UI.navy }}>{slot.code}</strong>
      <span style={{ fontSize: '13px', fontWeight: 800, color: slot.busy ? UI.busy : UI.free, whiteSpace: 'nowrap' }}>
        {slot.busy ? '🚗 ไม่ว่าง' : '✓ ว่าง'}
      </span>
    </div>
  );
}

// ===== หน้าหลักนักศึกษา: ดูที่ว่างแต่ละชั้น (ดูอย่างเดียว) =====
// onOpenStaff: ปุ่มเจ้าหน้าที่อยู่บน Header ใน App.jsx แล้ว (รับไว้ให้เข้ากันได้กับของเดิม)
// eslint-disable-next-line no-unused-vars
export function OverviewPage({ floors, isLiveDb, onOpenStaff, onBack }) {
  const [selectedId, setSelectedId] = useState(null);

  const totalSlots = floors.reduce((s, f) => s + f.total, 0);
  const totalFree = totalSlots - floors.reduce((s, f) => s + f.occupied, 0);
  const selected = floors.find((f) => f.id === selectedId) || floors[0];
  // แนะนำอัตโนมัติ (กฎง่ายๆ ไม่ใช่ AI): โซนที่ว่างมากที่สุดตอนนี้
  // จุดเชื่อมต่อ Gemini API (อนาคต): วิเคราะห์ช่วงเวลาพีคเพื่อแนะนำแม่นขึ้น
  const best = floors.reduce((a, f) => (f.total - f.occupied > a.total - a.occupied ? f : a), floors[0]);

  if (!selected) return null;
  const free = selected.total - selected.occupied;
  const { left, right } = buildSlots(selected);
  const rows = Math.max(left.length, right.length);

  return (
    <div style={{ display: 'grid', gap: '14px' }}>
      {/* แถบบน: ย้อนกลับ + สถานะการเชื่อมต่อ */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        {onBack ? (
          <button onClick={onBack} aria-label="ย้อนกลับ" style={{ ...card, boxShadow: 'none', borderRadius: '12px', padding: '6px 12px', fontSize: '16px', fontWeight: 700, color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}>
            ‹ กลับ
          </button>
        ) : <span />}
        <span style={{ fontSize: '13px', fontWeight: 700, color: isLiveDb ? UI.free : UI.gray }}>
          {isLiveDb ? '● อัปเดตสด (Realtime)' : '○ ข้อมูลตัวอย่าง (ยังไม่ต่อ DB)'}
        </span>
      </div>

      {/* สรุปรวม + แนะนำ */}
      <div style={{ ...card, padding: '16px', display: 'grid', gap: '10px' }}>
        <div style={{ fontSize: '15px', color: UI.gray, fontWeight: 600 }}>ว่างทั้งอาคารตอนนี้</div>
        <div style={{ fontSize: '40px', fontWeight: 800, color: UI.navy, lineHeight: 1 }}>
          {totalFree} <span style={{ fontSize: '18px', color: UI.gray, fontWeight: 600 }}>/ {totalSlots} ช่อง</span>
        </div>
        {best && best.total - best.occupied > 0 && (
          <button
            onClick={() => setSelectedId(best.id)}
            style={{ background: UI.freeBg, border: `2px solid ${UI.free}`, borderRadius: '12px', padding: '10px 12px', textAlign: 'left', fontSize: '15px', fontWeight: 700, color: UI.navy, cursor: 'pointer', fontFamily: UI.font }}
          >
            💡 แนะนำ: <span style={{ color: UI.free }}>{best.name}</span> ว่างมากที่สุด ({best.total - best.occupied} ช่อง) — แตะเพื่อดู
          </button>
        )}
      </div>

      {/* เลือกชั้น */}
      <div style={{ ...card, padding: '14px', display: 'grid', gap: '10px' }}>
        <div style={{ fontSize: '15px', fontWeight: 700, color: UI.orange }}>เลือกดูจำนวนที่ว่างแต่ละชั้น</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          {floors.map((f) => {
            const fFree = f.total - f.occupied;
            const active = f.id === selected.id;
            const full = fFree <= 0;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedId(f.id)}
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
                  {full ? '🚗 เต็ม' : `✓ ว่าง ${fFree}`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ผังช่องจอด */}
      <div style={{ ...card, padding: '14px', display: 'grid', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
          <strong style={{ fontSize: '18px', color: UI.navy }}>{selected.name} · {selected.sub_label}</strong>
          <span style={{ fontSize: '12px', color: UI.gray, background: '#F1F4F8', borderRadius: '8px', padding: '3px 8px' }}>โหมดดูอย่างเดียว</span>
        </div>
        <div style={{ display: 'flex', gap: '14px', fontSize: '13px', fontWeight: 700 }}>
          <span style={{ color: UI.free }}>✓ ว่าง</span>
          <span style={{ color: UI.busy }}>🚗 ไม่ว่าง</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 36px 1fr', gap: '6px', fontSize: '13px', fontWeight: 700, textAlign: 'center' }}>
          <div style={{ background: '#F1F4F8', borderRadius: '10px', padding: '6px' }}>แถวซ้าย (A)</div>
          <div style={{ background: UI.navy, color: '#fff', borderRadius: '10px', padding: '6px 0', fontSize: '11px' }}>เลน</div>
          <div style={{ background: '#F1F4F8', borderRadius: '10px', padding: '6px' }}>แถวขวา (B)</div>
        </div>
        <div style={{ maxHeight: '380px', overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 36px 1fr', gap: '6px', paddingRight: '2px' }}>
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} style={{ display: 'contents' }}>
              {left[i] ? <Slot slot={left[i]} /> : <div />}
              <div style={{ borderLeft: `2px dashed ${UI.line}`, borderRight: `2px dashed ${UI.line}`, background: UI.cream }} />
              {right[i] ? <Slot slot={right[i]} /> : <div />}
            </div>
          ))}
        </div>
      </div>

      {/* แถบสรุปชั้นที่เลือก */}
      <div style={{ ...card, padding: '12px 14px', display: 'grid', gridTemplateColumns: '1fr 1fr', textAlign: 'center' }}>
        <div>
          <div style={{ fontSize: '13px', color: UI.gray }}>ชั้นที่กำลังดู</div>
          <strong style={{ fontSize: '18px', color: UI.navy }}>{selected.name}</strong>
        </div>
        <div style={{ borderLeft: `2px solid ${UI.line}` }}>
          <div style={{ fontSize: '13px', color: UI.gray }}>จำนวนที่ว่าง</div>
          <strong style={{ fontSize: '20px', color: free > 0 ? UI.free : UI.busy }}>
            {free > 0 ? `✓ ${free} / ${selected.total} ช่อง` : '🚗 เต็ม'}
          </strong>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontSize: '12px', color: UI.gray }}>
        หน้านี้ดูอย่างเดียว · การเข้า-ออกต้องสแกน QR ประจำชั้น
      </div>
    </div>
  );
}

export function QrFloorPage({ floor, onSubmitParking, onBackOverview }) {
  const [plate, setPlate] = useState('');
  const [type, setType] = useState('รถยนต์');
  const [msg, setMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!floor) {
    return (
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '18px', display: 'grid', gap: '12px' }}>
        <strong style={{ fontSize: '15px' }}>ไม่พบรหัสชั้นจาก QR Code</strong>
        <button
          onClick={onBackOverview}
          style={{ background: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '12px', padding: '12px', fontWeight: '700', cursor: 'pointer' }}
        >
          ไปหน้าเว็บรวม
        </button>
      </div>
    );
  }

  const free = floor.total - floor.occupied;
  const full = free <= 0;

  const handleClick = async (action) => {
    if (submitting) return;
    setSubmitting(true);
    const res = await onSubmitParking({ floorId: floor.id, plate, type, action });
    setSubmitting(false);

    if (res.error) {
      setMsg({ ok: false, text: res.error });
      return;
    }
    setMsg({ ok: true, text: res.text });
    setPlate('');
  };

  return (
    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', display: 'grid', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '11px', fontWeight: '800', background: '#eff6ff', color: '#1d4ed8', padding: '5px 10px', borderRadius: '999px' }}>
          QR เฉพาะชั้น: {floor.id}
        </span>
        <button
          onClick={onBackOverview}
          style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '9px', padding: '6px 10px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
        >
          ดูเว็บรวม
        </button>
      </div>

      <div>
        <h2 style={{ margin: 0, fontSize: '20px' }}>{floor.name}</h2>
        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{floor.sub_label}</div>
        <div style={{ fontSize: '15px', marginTop: '8px', fontWeight: '800', color: full ? '#dc2626' : '#16a34a' }}>
          {full ? 'ที่จอดเต็มแล้ว' : `ว่าง ${free} ที่ จากทั้งหมด ${floor.total} ที่`}
        </div>
      </div>

      <label style={{ fontSize: '13px', fontWeight: '700', display: 'grid', gap: '6px' }}>
        ประเภทยานพาหนะ
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          style={{ padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '15px', background: '#ffffff' }}
        >
          <option value="รถยนต์">รถยนต์</option>
          <option value="มอเตอร์ไซค์">มอเตอร์ไซค์</option>
        </select>
      </label>

      <label style={{ fontSize: '13px', fontWeight: '700', display: 'grid', gap: '6px' }}>
        เลขทะเบียนรถ
        <input
          type="text"
          placeholder="เช่น 1กข 4521"
          value={plate}
          onChange={(e) => setPlate(e.target.value)}
          style={{ padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '16px' }}
        />
      </label>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
        <button
          disabled={full || submitting}
          onClick={() => handleClick('IN')}
          style={{ background: full ? '#94a3b8' : '#16a34a', color: '#ffffff', border: 'none', borderRadius: '12px', padding: '13px', fontWeight: '800', fontSize: '15px', cursor: full ? 'not-allowed' : 'pointer' }}
        >
          {submitting ? 'กำลังบันทึก...' : 'ยืนยันเข้าจอด'}
        </button>
        <button
          disabled={submitting}
          onClick={() => handleClick('OUT')}
          style={{ background: '#ea580c', color: '#ffffff', border: 'none', borderRadius: '12px', padding: '13px', fontWeight: '800', fontSize: '15px', cursor: 'pointer' }}
        >
          {submitting ? 'กำลังบันทึก...' : 'แจ้งนำรถออก'}
        </button>
      </div>

      {msg && (
        <div style={{ padding: '11px 12px', borderRadius: '12px', fontSize: '13px', fontWeight: '700', background: msg.ok ? '#dcfce7' : '#fee2e2', color: msg.ok ? '#15803d' : '#b91c1c' }}>
          {msg.text}
        </div>
      )}
    </div>
  );
}

export function StaffPage({ staff, onLogin, onLogout, logs, onVerify, onSendReport, onResetAll, report, onBackOverview }) {
  const [staffId, setStaffId] = useState('KBU-SEC-01');
  const [pin, setPin] = useState('1234');
  const [err, setErr] = useState('');
  const [shift, setShift] = useState(SHIFTS[1]);

  if (!staff) {
    const submitLogin = (e) => {
      e.preventDefault();
      const found = STAFF_USERS.find((u) => u.id === staffId.trim() && u.pin === pin.trim());
      if (!found) {
        setErr('รหัสหรือ PIN ไม่ถูกต้อง (ลอง KBU-SEC-01 / 1234)');
        return;
      }
      setErr('');
      onLogin(found);
    };

    return (
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '17px' }}>เข้าสู่ระบบเจ้าหน้าที่</h2>
          <button
            onClick={onBackOverview}
            style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '9px', padding: '6px 10px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
          >
            ← กลับเว็บรวม
          </button>
        </div>

        <form onSubmit={submitLogin} style={{ display: 'grid', gap: '10px' }}>
          <input
            type="text"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            placeholder="รหัสเจ้าหน้าที่"
            style={{ padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '14px' }}
          />
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="รหัส PIN"
            style={{ padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '14px' }}
          />
          {err && <div style={{ color: '#dc2626', fontSize: '12px', fontWeight: '700' }}>{err}</div>}
          <button
            type="submit"
            style={{ background: '#0f172a', color: '#ffffff', border: 'none', borderRadius: '12px', padding: '12px', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}
          >
            เข้าสู่ระบบ
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '14px', display: 'grid', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>เจ้าหน้าที่ผู้ตรวจรอบ (เฉพาะเจ้าหน้าที่เห็น Log)</div>
            <strong style={{ fontSize: '14px' }}>{staff.name}</strong>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={onBackOverview} style={{ padding: '7px 10px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
              เว็บรวม
            </button>
            <button onClick={onLogout} style={{ padding: '7px 10px', borderRadius: '9px', border: 'none', background: '#fee2e2', color: '#b91c1c', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>
              ออก
            </button>
          </div>
        </div>

        <select
          value={shift}
          onChange={(e) => setShift(e.target.value)}
          style={{ padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#ffffff' }}
        >
          {SHIFTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <button
          onClick={onResetAll}
          style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
        >
          ล้าง Log และรีเซ็ตยอดจอดเริ่มต้น (สำหรับเริ่มเทสใหม่)
        </button>
      </div>

      {logs.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', fontSize: '13px', color: '#64748b', textAlign: 'center' }}>
          ยังไม่มีรายการเข้า-ออกในระบบ (ลองสแกน QR ชั้นใดชั้นหนึ่งเพื่อบันทึกข้อมูลจริง)
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
          {logs.map((item) => (
            <div
              key={item.id}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '14px',
                padding: '12px',
                display: 'grid',
                gap: '8px',
                fontSize: '13px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{item.plate} · {item.action === 'IN' ? 'เข้าจอด' : 'ออก'}</strong>
                <span style={{ fontSize: '11px', color: '#64748b' }}>{item.time} น.</span>
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>{item.floor_name} ({item.vehicle_type})</div>
              <div style={{ fontSize: '12px', fontWeight: '700' }}>
                ผลตรวจ: {item.status === 'MATCH' ? 'ตรงตามจริง' : item.status === 'MISMATCH' ? 'ไม่ตรง / ผิดระเบียบ' : 'รอเดินตรวจ'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  onClick={() => onVerify(item.id, 'MATCH')}
                  style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', borderRadius: '10px', padding: '9px', fontSize: '12px', fontWeight: '800', cursor: 'pointer' }}
                >
                  ตรงจริง
                </button>
                <button
                  onClick={() => onVerify(item.id, 'MISMATCH')}
                  style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', borderRadius: '10px', padding: '9px', fontSize: '12px', fontWeight: '800', cursor: 'pointer' }}
                >
                  ไม่ตรง
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => onSendReport(shift)}
        style={{ background: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '12px', padding: '13px', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}
      >
        ส่งข้อมูลสรุปรอบตรวจให้หัวหน้างาน
      </button>

      {report && (
        <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '14px', padding: '12px', fontSize: '12px', color: '#1e3a8a', display: 'grid', gap: '4px' }}>
          <strong>ส่งรายงานให้หัวหน้างานแล้ว ({report.time} น.)</strong>
          <div>ผู้ส่ง: {report.staffName}</div>
          <div>รอบ: {report.shift}</div>
          <div>ยอดจอด: {report.parkingSummary}</div>
          <div>ผลตรวจ: {report.auditSummary}</div>
        </div>
      )}
    </div>
  );
}