import { useEffect, useState } from 'react';
import { DEFAULT_FLOORS, supabase } from './data';
import { OverviewPage, QrFloorPage, StaffPage } from './ViewPages';

function getFloorFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('floor');
}

const FLOOR_ORDER = ['F1', 'F2', 'F3A', 'F3B', 'F4', 'F5', 'F6'];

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
  };

  const handleSubmitParking = async ({ floorId: targetId, plate, type, action }) => {
    const cleanPlate = plate.trim().toUpperCase();
    if (!cleanPlate) return { error: 'กรุณากรอกเลขทะเบียนรถ' };
    if (!supabase) return { error: 'ยังไม่ได้ตั้งค่า Supabase ในไฟล์ .env' };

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
    <div style={{ minHeight: '100vh', background: '#0f172a', fontFamily: 'sans-serif', color: '#0f172a', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '420px', minHeight: '100vh', background: '#f8fafc' }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 10, background: '#0f172a', color: '#ffffff', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b' }}>
          <strong style={{ fontSize: '15px', cursor: 'pointer' }} onClick={backToOverview}>KBU Smart Parking</strong>
          <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>
            {qrFloorId ? `QR ${qrFloorId}` : showStaff ? 'Staff' : 'Mobile'}
          </span>
        </header>

        <main style={{ padding: '12px' }}>
          {qrFloorId ? (
            <QrFloorPage floor={currentFloor} onSubmitParking={handleSubmitParking} onBackOverview={backToOverview} />
          ) : showStaff ? (
            <StaffPage
              staff={staff}
              onLogin={setStaff}
              onLogout={() => { setStaff(null); setReport(null); }}
              logs={logs}
              onVerify={handleVerify}
              onSendReport={handleSendReport}
              report={report}
              onBackOverview={backToOverview}
              onResetAll={handleResetAll}
            />
          ) : (
            <OverviewPage
              floors={floors}
              isLiveDb={Boolean(supabase)}
              onOpenStaff={() => setShowStaff(true)}
            />
          )}
        </main>
      </div>
    </div>
  );
}