import { useState } from 'react';
import { SHIFTS, STAFF_USERS } from './data';

export function OverviewPage({ floors, isLiveDb, onOpenStaff }) {
  const totalSlots = floors.reduce((sum, f) => sum + f.total, 0);
  const totalOccupied = floors.reduce((sum, f) => sum + f.occupied, 0);
  const totalFree = totalSlots - totalOccupied;

  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '14px', display: 'grid', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: '700', color: isLiveDb ? '#15803d' : '#b45309' }}>
            {isLiveDb ? '● เชื่อมต่อ Realtime DB แล้ว' : '● ยังไม่ได้ตั้งค่า .env Supabase'}
          </span>
          <button
            onClick={onOpenStaff}
            style={{ background: '#0f172a', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '8px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
          >
            เจ้าหน้าที่
          </button>
        </div>

        <div style={{ fontSize: '23px', fontWeight: '800', color: '#0f172a' }}>
          ว่างรวม {totalFree} ที่{' '}
          <span style={{ fontSize: '12px', fontWeight: '500', color: '#64748b' }}>/ ทั้งหมด {totalSlots} ที่</span>
        </div>

        <div style={{ fontSize: '12px', color: '#475569', background: '#f8fafc', padding: '8px 10px', borderRadius: '10px', lineHeight: 1.45 }}>
          หน้านี้แสดงจำนวนที่ว่างเรียลไทม์เท่านั้น การเข้าจอดหรือนำรถออกต้องสแกน QR ประจำชั้นนั้น
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
        {floors.map((floor) => {
          const free = floor.total - floor.occupied;
          const full = free <= 0;
          const qrUrl = `${window.location.origin}${window.location.pathname}?floor=${floor.id}`;
          return (
            <div
              key={floor.id}
              style={{
                background: '#ffffff',
                border: `2px solid ${full ? '#fca5a5' : '#bbf7d0'}`,
                borderRadius: '16px',
                padding: '13px 14px',
                display: 'grid',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <div>
                  <strong style={{ fontSize: '15px', color: '#0f172a' }}>{floor.name}</strong>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>{floor.sub_label}</div>
                </div>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: '800',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: full ? '#fee2e2' : '#dcfce7',
                    color: full ? '#b91c1c' : '#15803d',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {full ? 'เต็ม' : `ว่าง ${free} ที่`}
                </span>
              </div>

              <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>
                ว่าง {free} ที่ / ทั้งหมด {floor.total} ที่
              </div>

              <div style={{ fontSize: '11px', color: '#64748b', wordBreak: 'break-all', background: '#f8fafc', padding: '6px 8px', borderRadius: '8px' }}>
                ลิงก์สร้าง QR ชั้นนี้: {qrUrl}
              </div>
            </div>
          );
        })}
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