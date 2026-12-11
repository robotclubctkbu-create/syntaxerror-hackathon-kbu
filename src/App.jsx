import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_FLOORS, supabase } from './data';
import { LandingPage, OverviewPage, QrFloorPage, StaffLoginModal, StaffPage, UI } from './ViewPages';

function getFloorFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('floor');
}

// ลำดับชั้นตาม data.js (แก้ที่ data.js ที่เดียว)
const FLOOR_ORDER = DEFAULT_FLOORS.map((f) => f.id);

function sortFloors(list) {
  return [...list].sort((a, b) => FLOOR_ORDER.indexOf(a.id) - FLOOR_ORDER.indexOf(b.id));
}

export default function App() {
  const [floors, setFloors] = useState(DEFAULT_FLOORS);
  const [logs, setLogs] = useState([]);
  const [qrFloorId, setQrFloorId] = useState(getFloorFromQuery);
  const [showStaff, setShowStaff] = useState(false);
  const [staff, setStaff] = useState(null);
  const [report, setReport] = useState(null);
  // หน้าแรก (Landing): ถ้าเปิดจาก QR ข้ามหน้าแรกไปเลย
  const [entered, setEntered] = useState(() => Boolean(getFloorFromQuery()));
  // ป๊อปอัปลงทะเบียนเจ้าหน้าที่ + แจ้งเตือนสั้นๆ (Toast)
  const [loginOpen, setLoginOpen] = useState(false);
  const [toast, setToast] = useState('');
  // ทะเบียนรายช่องที่เจ้าหน้าที่แก้ไข (จำในหน้าเว็บ) { floorId: [ { code, busy, plate, logId } ] }
  const [slotMap, setSlotMap] = useState({});
  const updateSlotMap = (floorId, slots) => setSlotMap((m) => ({ ...m, [floorId]: slots }));

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(''), 2500);
  };

  // ปุ่มเจ้าหน้าที่: ถ้าลงทะเบียนแล้วเข้าหน้าเจ้าหน้าที่เลย ถ้ายังให้เปิดป๊อปอัป
  const openStaff = () => {
    if (staff) setShowStaff(true);
    else setLoginOpen(true);
  };

  const handleStaffLogin = (user) => {
    setStaff(user);
    setLoginOpen(false);
    setShowStaff(true);
    showToast(`ลงทะเบียนเจ้าหน้าที่ ${user.name} สำเร็จ เข้าสู่ระบบปฏิบัติงาน`);
  };

  // ปุ่มย้อนกลับบน Header
  const goBack = () => {
    if (qrFloorId) return backToOverview();
    if (showStaff) return setShowStaff(false);
    setEntered(false);
  };

  const pageTitle = qrFloorId ? 'บันทึกเข้า-ออก (QR)' : showStaff ? 'ระบบปฏิบัติการเจ้าหน้าที่' : entered ? 'ดูที่ว่างแต่ละชั้น' : 'KBU Smart Parking';
  const onLanding = !qrFloorId && !showStaff && !entered;

  const fetchAllData = async () => {
    if (!supabase) return;
    const { data: floorRows } = await supabase.from('floors').select('*');
    if (floorRows && floorRows.length > 0) {
      setFloors(sortFloors(floorRows));
    }
    const { data: logRows } = await supabase
      .from('parking_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (logRows) {
      setLogs(logRows);
    }
  };

  useEffect(() => {
    fetchAllData();

    if (!supabase) return;
    const channel = supabase
      .channel('kbu-parking-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'floors' }, () => {
        fetchAllData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'parking_logs' }, () => {
        fetchAllData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setQrFloorId(getFloorFromQuery());
      setShowStaff(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const backToOverview = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('floor');
    window.history.pushState({}, '', url);
    setQrFloorId(null);
    setShowStaff(false);
    setEntered(true);
  };

  // ตรวจสถานะล่าสุดของรถ 1 คัน จาก parking_logs (ทะเบียนรูปแบบมาตรฐานเดียวกัน = คันเดียวกัน)
  // คืน { parked, floorId, floorName } หรือ null ถ้าตรวจไม่ได้
  const checkCarStatus = useCallback(async (plate) => {
    if (!supabase || !plate) return null;
    const { data, error } = await supabase
      .from('parking_logs')
      .select('action, floor_id, floor_name')
      .eq('plate', plate.trim().toUpperCase())
      .order('created_at', { ascending: false })
      .limit(1);
    if (error) return null;
    const last = data && data[0];
    if (last && last.action === 'IN') return { parked: true, floorId: last.floor_id, floorName: last.floor_name };
    return { parked: false };
  }, []);

  const handleSubmitParking = async ({ floorId: requestedId, plate, type, action, force = false }) => {
    const cleanPlate = plate.trim().toUpperCase();
    if (!cleanPlate) return { error: 'กรุณากรอกเลขทะเบียนรถ' };
    if (!supabase) return { error: 'ยังไม่ได้ตั้งค่า Supabase ในไฟล์ .env' };

    let targetId = requestedId;
    // กันจองซ้ำทั้งอาคาร: รถที่ยังไม่นำออกห้ามเข้าจอดซ้ำ / นำออกได้เฉพาะรถที่จอดอยู่
    // (force = เจ้าหน้าที่ลบช่องที่ไม่รู้ทะเบียน ข้ามการตรวจนี้)
    if (!force) {
      const st = await checkCarStatus(cleanPlate);
      if (action === 'IN' && st && st.parked) return { error: `รถ ${cleanPlate} จอดอยู่แล้วที่ ${st.floorName} — ต้องแจ้งนำรถออกก่อน` };
      if (action === 'OUT') {
        if (st && !st.parked) return { error: `ไม่พบว่ารถ ${cleanPlate} จอดอยู่ในอาคาร` };
        // สแกน QR ชั้นไหนก็นำออกได้ แต่ลดยอดที่ชั้นที่รถจอดอยู่จริง
        if (st && st.floorId) targetId = st.floorId;
      }
    }

    const target = floors.find((f) => f.id === targetId);
    if (!target) return { error: 'ไม่พบชั้นที่เลือก' };
    if (action === 'IN' && target.occupied >= target.total) return { error: `${target.name} เต็มแล้ว` };
    if (action === 'OUT' && target.occupied <= 0) return { error: `${target.name} ไม่มีรถจอดอยู่` };

    const nextOccupied = action === 'IN' ? target.occupied + 1 : target.occupied - 1;

    const { error: floorErr } = await supabase
      .from('floors')
      .update({ occupied: nextOccupied })
      .eq('id', targetId);

    if (floorErr) return { error: 'อัปเดตจำนวนที่จอดไม่สำเร็จ: ' + floorErr.message };

    const now = Date.now();
    const time = new Date(now).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });

    const { error: logErr } = await supabase.from('parking_logs').insert({
      id: String(now),
      time,
      floor_id: target.id,
      floor_name: target.name,
      plate: cleanPlate,
      vehicle_type: type,
      action,
      status: 'PENDING',
      created_at: now,
    });

    if (logErr) return { error: 'บันทึก Log ไม่สำเร็จ: ' + logErr.message };

    await fetchAllData();
    return { text: `${action === 'IN' ? 'บันทึกเข้าจอด' : 'บันทึกนำรถออก'} ${cleanPlate} ที่ ${target.name} สำเร็จ` };
  };

  // เจ้าหน้าที่แก้เลขทะเบียนให้ตรงตามจริง (อัปเดตตาราง parking_logs ใน Supabase)
  const handleEditPlate = async (logId, plate) => {
    if (!supabase) return { error: 'ยังไม่ได้ตั้งค่า Supabase ในไฟล์ .env' };
    const { error } = await supabase.from('parking_logs').update({ plate }).eq('id', logId);
    if (error) return { error: 'แก้ไขทะเบียนไม่สำเร็จ: ' + error.message };
    await fetchAllData();
    return {};
  };

  const handleVerify = async (id, status) => {
    if (!supabase) return;
    await supabase.from('parking_logs').update({ status }).eq('id', id);
    await fetchAllData();
  };

  const handleSendReport = (shift) => {
    if (!staff) return;
    const total = floors.reduce((s, f) => s + f.total, 0);
    const occupied = floors.reduce((s, f) => s + f.occupied, 0);
    const match = logs.filter((l) => l.status === 'MATCH').length;
    const mismatch = logs.filter((l) => l.status === 'MISMATCH').length;
    const pending = logs.filter((l) => l.status === 'PENDING').length;

    setReport({
      time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      staffName: staff.name,
      shift,
      parkingSummary: `จอด ${occupied}/${total} ที่ (ว่าง ${total - occupied} ที่)`,
      auditSummary: `ตรงจริง ${match} | ไม่ตรง ${mismatch} | รอตรวจ ${pending}`,
    });
  };

  const handleResetAll = async () => {
    if (!supabase) return;
    await supabase.from('parking_logs').delete().neq('id', '');
    for (const f of DEFAULT_FLOORS) {
      await supabase.from('floors').update({ occupied: f.occupied }).eq('id', f.id);
    }
    setReport(null);
    await fetchAllData();
  };

  const currentFloor = qrFloorId ? floors.find((f) => f.id === qrFloorId) || null : null;

  return (
    <div style={{ colorScheme: 'light', textAlign: 'left', minHeight: '100vh', background: '#EDE6DC', fontFamily: UI.font, color: UI.navy, display: 'flex', justifyContent: 'center', padding: '16px 10px' }}>
      {/* ฟอนต์ Kanit จาก Google Fonts (ถ้าไม่มีเน็ตจะใช้ฟอนต์สำรอง) */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700;800&display=swap" />
      {/* ให้ปุ่ม/ช่องกรอกใช้ฟอนต์เดียวกับทั้งหน้า (ค่าเริ่มต้นของเบราว์เซอร์ไม่สืบทอดฟอนต์) */}
      <style>{'button, input, select, textarea { font-family: inherit; }'}</style>
      <div style={{ width: '100%', maxWidth: '560px', minHeight: 'calc(100vh - 32px)', background: UI.cream, border: `2px solid ${UI.navy}`, borderRadius: '24px', boxShadow: `6px 6px 0 ${UI.navy}`, overflow: 'hidden' }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 10, background: '#ffffff', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: `2px solid ${UI.navy}` }}>
          {onLanding ? (
            <span style={{ width: '38px', height: '38px', borderRadius: '10px', background: UI.orange, color: '#fff', border: `2px solid ${UI.navy}`, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: '18px' }}>P</span>
          ) : (
            <button onClick={goBack} aria-label="ย้อนกลับ" style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#fff', color: UI.navy, border: `2px solid ${UI.navy}`, boxShadow: `2px 2px 0 ${UI.navy}`, fontWeight: 800, fontSize: '20px', cursor: 'pointer', fontFamily: UI.font }}>‹</button>
          )}
          <div>
            <strong style={{ fontSize: '18px', display: 'block', lineHeight: 1.2 }}>{pageTitle}</strong>
            <span style={{ fontSize: '13px', color: UI.gray }}>อาคารจอดรถหลัก · โซน 3A – 6B</span>
          </div>
        </header>

        <main style={{ padding: '12px' }}>
          {qrFloorId ? (
            <QrFloorPage floor={currentFloor} onSubmitParking={handleSubmitParking} onBackOverview={backToOverview} onCheckCar={checkCarStatus} />
          ) : showStaff ? (
            <StaffPage
              staff={staff}
              floors={floors}
              onRequestLogin={() => setLoginOpen(true)}
              onLogout={() => { setStaff(null); setReport(null); setShowStaff(false); showToast('ออกเวรเรียบร้อย'); }}
              logs={logs}
              slotMap={slotMap}
              onSlotMapChange={updateSlotMap}
              onSubmitParking={handleSubmitParking}
              onEditPlate={handleEditPlate}
              onToast={showToast}
              // ส่วนรายงาน/ตรวจ Log ตัดออกจากหน้าจอแล้ว (handler ยังอยู่ให้ใช้ต่อได้)
              onVerify={handleVerify}
              onSendReport={handleSendReport}
              report={report}
              onResetAll={handleResetAll}
            />
          ) : !entered ? (
            <LandingPage onEnter={() => setEntered(true)} onOpenStaff={openStaff} />
          ) : (
            <OverviewPage
              floors={floors}
              isLiveDb={Boolean(supabase)}
              onOpenStaff={openStaff}
              logs={logs}
              slotMap={slotMap}
            />
          )}
        </main>
      </div>

      {loginOpen && <StaffLoginModal onClose={() => setLoginOpen(false)} onLogin={handleStaffLogin} />}

      {toast && (
        <div role="status" style={{ position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)', zIndex: 60, background: UI.navy, color: '#fff', border: `2px solid ${UI.orange}`, boxShadow: `4px 4px 0 ${UI.orange}`, borderRadius: '14px', padding: '12px 16px', fontSize: '15px', fontWeight: 700, maxWidth: '90vw' }}>
          <span style={{ color: UI.freeFill }}>●</span> {toast}
        </div>
      )}
    </div>
  );
}