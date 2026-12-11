import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_FLOORS, supabase } from './data';
import { LandingPage, OverviewPage, QR_EXIT_MODE, QrFloorPage, StaffLoginModal, StaffPage, UI } from './ViewPages';

function getFloorFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('floor');
}

const FLOOR_ORDER = DEFAULT_FLOORS.map((f) => f.id);

function sortFloors(list) {
  return [...list].sort((a, b) => FLOOR_ORDER.indexOf(a.id) - FLOOR_ORDER.indexOf(b.id));
}

export default function App() {
  const [floors, setFloors] = useState(DEFAULT_FLOORS);
  const [logs, setLogs] = useState([]);
  const [slotsByFloor, setSlotsByFloor] = useState({});
  const [qrFloorId, setQrFloorId] = useState(getFloorFromQuery);
  const [showStaff, setShowStaff] = useState(false);
  const [staff, setStaff] = useState(null);
  const [report, setReport] = useState(null);
  const [entered, setEntered] = useState(() => Boolean(getFloorFromQuery()));
  const [loginOpen, setLoginOpen] = useState(false);
  const [toast, setToast] = useState('');
  // หน้า QR: ช่องจอดที่เลือก ('' = ยังอยู่ขั้นเลือกช่อง)
  const [qrSlot, setQrSlot] = useState('');

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(''), 2500);
  };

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

  // ปุ่มย้อนกลับบน Header (หน้า QR ขั้นกรอกทะเบียน → กลับไปเลือกช่องจอดใหม่)
  const goBack = () => {
    if (qrFloorId && qrSlot) return setQrSlot('');
    if (qrFloorId) return backToOverview();
    if (showStaff) return setShowStaff(false);
    setEntered(false);
  };

  const pageTitle = qrFloorId
    ? qrSlot === QR_EXIT_MODE
      ? 'แจ้งนำรถออก'
      : qrSlot
        ? 'กรอกทะเบียนรถ'
        : 'เลือกช่องจอด'
    : showStaff
      ? 'ระบบปฏิบัติการเจ้าหน้าที่'
      : entered
        ? 'ดูที่ว่างแต่ละชั้น'
        : 'KBU Parking';
  const onLanding = !qrFloorId && !showStaff && !entered;

  const fetchAllData = useCallback(async () => {
    if (!supabase) return;

    const [{ data: floorRows }, { data: slotRows }, { data: logRows }] = await Promise.all([
      supabase.from('floors').select('*'),
      supabase.from('parking_slots').select('*').order('sort_index', { ascending: true }),
      supabase.from('parking_logs').select('*').order('created_at', { ascending: false }).limit(50),
    ]);

    if (floorRows && floorRows.length > 0) {
      setFloors(sortFloors(floorRows));
    }

    if (slotRows) {
      const grouped = {};
      for (const row of slotRows) {
        if (!grouped[row.floor_id]) grouped[row.floor_id] = [];
        grouped[row.floor_id].push({
          id: row.id,
          floorId: row.floor_id,
          code: row.slot_code,
          sortIndex: row.sort_index,
          busy: Boolean(row.is_occupied),
          plate: row.plate || null,
          logId: row.log_id || null,
        });
      }
      setSlotsByFloor(grouped);
    }

    if (logRows) {
      setLogs(logRows);
    }
  }, []);

  useEffect(() => {
    fetchAllData();

    if (!supabase) return;
    const channel = supabase
      .channel('kbu-parking-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'floors' }, () => fetchAllData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'parking_slots' }, () => fetchAllData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'parking_logs' }, () => fetchAllData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchAllData]);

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

  // ตรวจสถานะล่าสุดของรถ 1 คัน (ทั้งจาก parking_slots และ parking_logs)
  const checkCarStatus = useCallback(async (plate) => {
    if (!supabase || !plate) return null;
    const clean = plate.trim().toUpperCase();

    const { data: activeSlot } = await supabase
      .from('parking_slots')
      .select('floor_id, slot_code')
      .eq('plate', clean)
      .eq('is_occupied', true)
      .limit(1);

    if (activeSlot && activeSlot[0]) {
      const f = floors.find((item) => item.id === activeSlot[0].floor_id);
      return {
        parked: true,
        floorId: activeSlot[0].floor_id,
        floorName: f ? f.name : activeSlot[0].floor_id,
        slotCode: activeSlot[0].slot_code,
      };
    }

    const { data, error } = await supabase
      .from('parking_logs')
      .select('action, floor_id, floor_name, slot_code')
      .eq('plate', clean)
      .order('created_at', { ascending: false })
      .limit(1);

    if (error) return null;
    const last = data && data[0];
    if (last && last.action === 'IN') {
      return {
        parked: true,
        floorId: last.floor_id,
        floorName: last.floor_name,
        slotCode: last.slot_code || null,
      };
    }
    return { parked: false };
  }, [floors]);

  // ซิงก์ยอด occupied ของชั้นให้ตรงกับจำนวนช่องไม่ว่างจริงใน parking_slots
  const syncFloorOccupied = async (floorId) => {
    const { count } = await supabase
      .from('parking_slots')
      .select('*', { count: 'exact', head: true })
      .eq('floor_id', floorId)
      .eq('is_occupied', true);

    if (typeof count === 'number') {
      await supabase
        .from('floors')
        .update({ occupied: count, updated_at: new Date().toISOString() })
        .eq('id', floorId);
    }
  };

  const handleSubmitParking = async ({ floorId: requestedId, slotCode, plate, type, action, force = false }) => {
    const cleanPlate = plate.trim().toUpperCase();
    if (!cleanPlate) return { error: 'กรุณากรอกเลขทะเบียนรถ' };
    if (!supabase) return { error: 'ยังไม่ได้ตั้งค่า Supabase ในไฟล์ .env' };

    let targetId = requestedId;
    let targetSlotCode = slotCode || null;

    if (!force) {
      const st = await checkCarStatus(cleanPlate);
      if (action === 'IN' && st && st.parked) {
        return {
          error: `รถ ${cleanPlate} จอดอยู่แล้วที่ ${st.floorName}${st.slotCode ? ` ช่อง ${st.slotCode}` : ''} — ต้องแจ้งนำรถออกก่อน`,
        };
      }
      if (action === 'OUT') {
        if (st && !st.parked) return { error: `ไม่พบว่ารถ ${cleanPlate} จอดอยู่ในอาคาร` };
        if (st && st.floorId) targetId = st.floorId;
        if (!targetSlotCode && st && st.slotCode) targetSlotCode = st.slotCode;
      }
    }

    const target = floors.find((f) => f.id === targetId);
    if (!target) return { error: 'ไม่พบชั้นที่เลือก' };

    const now = Date.now();
    const logId = String(now);
    const time = new Date(now).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });

    if (action === 'IN') {
      if (!targetSlotCode) return { error: 'กรุณาเลือกช่องจอดที่ต้องการก่อนกดยืนยัน' };

      // อัปเดตแบบ Atomic (เฉพาะช่องที่ is_occupied = false เท่านั้น ป้องกัน 2 คันกดช่องเดียวกันพร้อมกัน)
      const { data: claimed, error: slotErr } = await supabase
        .from('parking_slots')
        .update({
          is_occupied: true,
          plate: cleanPlate,
          log_id: logId,
          updated_at: new Date().toISOString(),
        })
        .eq('floor_id', targetId)
        .eq('slot_code', targetSlotCode)
        .eq('is_occupied', false)
        .select();

      if (slotErr) return { error: 'จองช่องจอดไม่สำเร็จ: ' + slotErr.message };
      if (!claimed || claimed.length === 0) {
        await fetchAllData();
        return { error: `ช่อง ${targetSlotCode} ถูกจองไปแล้ว กรุณาเลือกช่องว่างอื่น` };
      }
    } else {
      // OUT: ปลดล็อกช่องจอดให้กลับมาว่าง
      let query = supabase
        .from('parking_slots')
        .update({
          is_occupied: false,
          plate: null,
          log_id: null,
          updated_at: new Date().toISOString(),
        })
        .eq('floor_id', targetId)
        .eq('is_occupied', true);

      if (targetSlotCode) {
        query = query.eq('slot_code', targetSlotCode);
      } else {
        query = query.eq('plate', cleanPlate);
      }

      const { data: released, error: relErr } = await query.select();
      if (relErr) return { error: 'คืนช่องจอดไม่สำเร็จ: ' + relErr.message };
      if (!targetSlotCode && released && released[0]) {
        targetSlotCode = released[0].slot_code;
      }
    }

    await syncFloorOccupied(targetId);

    const { error: logErr } = await supabase.from('parking_logs').insert({
      id: logId,
      time,
      floor_id: target.id,
      floor_name: target.name,
      slot_code: targetSlotCode,
      plate: cleanPlate,
      vehicle_type: type,
      action,
      status: 'PENDING',
      created_at: now,
    });

    if (logErr) return { error: 'บันทึก Log ไม่สำเร็จ: ' + logErr.message };

    await fetchAllData();
    const slotText = targetSlotCode ? ` ช่อง ${targetSlotCode}` : '';
    return {
      text: `${action === 'IN' ? 'บันทึกเข้าจอด' : 'บันทึกนำรถออก'} ${cleanPlate} ที่ ${target.name}${slotText} สำเร็จ`,
      slotCode: targetSlotCode,
    };
  };

  // เจ้าหน้าที่แก้ไขเลขทะเบียนในช่องจอด + อัปเดตใน parking_logs ด้วย
  const handleEditSlotPlate = async (floorId, slotCode, logId, plate) => {
    if (!supabase) return { error: 'ยังไม่ได้ตั้งค่า Supabase ในไฟล์ .env' };
    const { error: slotErr } = await supabase
      .from('parking_slots')
      .update({ plate, updated_at: new Date().toISOString() })
      .eq('floor_id', floorId)
      .eq('slot_code', slotCode);

    if (slotErr) return { error: 'แก้ไขทะเบียนในช่องจอดไม่สำเร็จ: ' + slotErr.message };

    if (logId) {
      await supabase.from('parking_logs').update({ plate }).eq('id', logId);
    }
    await fetchAllData();
    return {};
  };

  // รายงานรายวัน: ดึง parking_logs ของวันที่เลือก (+7 วันถัดไป เพื่อหาเวลาออกของรถที่เข้าวันนั้น)
  const loadDayLogs = useCallback(async (dateStr) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const start = new Date(y, m - 1, d).getTime();
    const end = start + 8 * 24 * 60 * 60 * 1000;
    if (!supabase) {
      return { rows: logs.filter((l) => Number(l.created_at) >= start && Number(l.created_at) < end) };
    }
    const { data, error } = await supabase
      .from('parking_logs')
      .select('id, plate, floor_name, slot_code, action, created_at')
      .gte('created_at', start)
      .lt('created_at', end)
      .order('created_at', { ascending: true })
      .limit(2000);
    if (error) return { error: 'โหลดรายงานไม่สำเร็จ: ' + error.message };
    return { rows: data || [] };
  }, [logs]);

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
    if (!supabase) return { error: 'ยังไม่ได้ตั้งค่า Supabase ในไฟล์ .env' };
    const { error: logError } = await supabase.from('parking_logs').delete().neq('id', '');
    if (logError) return { error: 'ล้างประวัติไม่สำเร็จ: ' + logError.message };

    const { error: slotError } = await supabase
      .from('parking_slots')
      .update({ is_occupied: false, plate: null, log_id: null, updated_at: new Date().toISOString() })
      .neq('id', '');
    if (slotError) return { error: 'คืนช่องจอดไม่สำเร็จ: ' + slotError.message };

    for (const f of DEFAULT_FLOORS) {
      await supabase.from('floors').update({ occupied: 0, updated_at: new Date().toISOString() }).eq('id', f.id);
    }
    setReport(null);
    await fetchAllData();
    showToast('ล้าง Log และคืนทุกช่องจอดเป็นว่างแล้ว');
    return {};
  };

  const currentFloor = qrFloorId ? floors.find((f) => f.id === qrFloorId) || null : null;

  return (
    <div style={{ colorScheme: 'light', textAlign: 'left', height: '100dvh', boxSizing: 'border-box', background: '#EDE6DC', fontFamily: UI.font, color: UI.navy, display: 'flex', justifyContent: 'center', padding: '10px 8px' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700;800&display=swap" />
      {/* ให้หัวข้อ ปุ่ม และช่องกรอกใช้ฟอนต์ Kanit เดียวกันทั้งเว็บ (index.css ตั้ง h1/h2 เป็นฟอนต์อื่น) */}
      <style>{'h1, h2, h3, h4, strong, button, input, select, textarea { font-family: inherit; } h1, h2 { letter-spacing: normal; }'}</style>
      <div style={{ width: '100%', maxWidth: '560px', height: '100%', display: 'flex', flexDirection: 'column', background: UI.cream, border: `2px solid ${UI.navy}`, borderRadius: '24px', boxShadow: `6px 6px 0 ${UI.navy}`, overflow: 'hidden' }}>
        <header style={{ flexShrink: 0, zIndex: 10, background: '#ffffff', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: `2px solid ${UI.navy}` }}>
          {onLanding ? (
            <img src="/favicon.svg" alt="KBU Parking" width="38" height="38" style={{ display: 'block', borderRadius: '10px' }} />
          ) : (
            <button onClick={goBack} aria-label="ย้อนกลับ" style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#fff', color: UI.navy, border: `2px solid ${UI.navy}`, boxShadow: `2px 2px 0 ${UI.navy}`, fontWeight: 800, fontSize: '20px', cursor: 'pointer', fontFamily: UI.font }}>‹</button>
          )}
          <div>
            <strong style={{ fontSize: '18px', display: 'block', lineHeight: 1.2 }}>{pageTitle}</strong>
            <span style={{ fontSize: '13px', color: UI.gray }}>อาคารจอดรถหลัก · โซน 3A – 6B</span>
          </div>
        </header>

        <main style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column' }}>
          {qrFloorId ? (
            <QrFloorPage
              floor={currentFloor}
              slots={currentFloor ? slotsByFloor[currentFloor.id] || [] : []}
              onSubmitParking={handleSubmitParking}
              onBackOverview={backToOverview}
              onCheckCar={checkCarStatus}
              selectedSlotCode={qrSlot}
              onSelectSlot={setQrSlot}
            />
          ) : showStaff ? (
            <StaffPage
              staff={staff}
              floors={floors}
              slotsByFloor={slotsByFloor}
              onRequestLogin={() => setLoginOpen(true)}
              onLogout={() => { setStaff(null); setReport(null); setShowStaff(false); showToast('ออกเวรเรียบร้อย'); }}
              onSubmitParking={handleSubmitParking}
              onEditSlotPlate={handleEditSlotPlate}
              onLoadDayLogs={loadDayLogs}
              onToast={showToast}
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
              slotsByFloor={slotsByFloor}
              isLiveDb={Boolean(supabase)}
              onOpenStaff={openStaff}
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