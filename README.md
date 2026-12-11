# KBU Smart Parking

## English

### 1. Project Overview

**KBU Smart Parking** is a responsive parking-management web application for a multi-floor building. It gives users a real-time overview of parking availability and provides floor-specific QR entry pages for recording vehicle entry and exit.

The application is designed for a main parking building divided into eight zones:

| Floor ID | Display Name | Zone |
|---|---|---|
| `F3A` | Floor 3A | Main zone on Floor 3 |
| `F3B` | Floor 3B | Sub zone on Floor 3 |
| `F4A` | Floor 4A | Main zone on Floor 4 |
| `F4B` | Floor 4B | Sub zone on Floor 4 |
| `F5A` | Floor 5A | Main zone on Floor 5 |
| `F5B` | Floor 5B | Sub zone on Floor 5 |
| `F6A` | Floor 6A | Main zone on Floor 6 |
| `F6B` | Floor 6B | Sub zone on Floor 6 |

Each floor has 20 parking slots. Slots are divided into a left row labeled `A` and a right row labeled `B`, with 10 slots in each row.

### 2. Project Purpose

This project demonstrates how a parking facility can:

- display live, building-wide parking availability;
- show the availability of each individual floor;
- let a driver enter and exit through a floor-specific QR link;
- prevent duplicate entry for an already parked vehicle;
- prevent two users from claiming the same free slot at the same time;
- allow authorized staff to inspect, add, edit, or clear parking records;
- synchronize state across open browser tabs and devices through Supabase Realtime;
- continue to render with a built-in demo fallback when Supabase is not configured.

### 3. Main Features

#### 3.1 Public Parking Overview

- Displays the total number of free slots in the whole building.
- Displays `Live (Realtime)` when Supabase is configured and working.
- Displays `Demo data` when the application is using fallback data.
- Suggests the floor with the most available spaces.
- Allows selection of one of eight floors.
- Displays each floor in a left/right parking layout.
- Uses green or red indicators to identify free and occupied slots.
- The overview is view-only; entry and exit operations require a floor QR page or staff login.

#### 3.2 Floor QR Entry and Exit

Each floor has a dedicated URL using a `floor` query parameter:

```text
https://YOUR-DOMAIN.example/?floor=F3A
https://YOUR-DOMAIN.example/?floor=F3B
https://YOUR-DOMAIN.example/?floor=F4A
https://YOUR-DOMAIN.example/?floor=F4B
https://YOUR-DOMAIN.example/?floor=F5A
https://YOUR-DOMAIN.example/?floor=F5B
https://YOUR-DOMAIN.example/?floor=F6A
https://YOUR-DOMAIN.example/?floor=F6B
```

The page:

1. Shows the selected floor and its free/occupied total.
2. Accepts a Thai vehicle plate number.
3. Provides a searchable province selector.
4. Checks whether the vehicle is already parked.
5. Requires the driver to choose a free slot for an entry.
6. Records the entry with a timestamp and slot code.
7. Uses the last known slot to simplify vehicle exit.
8. Updates the floor occupancy count and all open views after every operation.

The plate input accepts formats such as `1กข1234` and combines it with a selected province to create a complete stored plate, for example `1กข 1234 กรุงเทพมหานคร`.

The browser stores the latest typed plate locally using `localStorage`, so a refresh or accidental re-navigation can restore the previous input.

#### 3.3 Vehicle Status and Duplicate Protection

Before an entry or exit operation, the application checks the latest status of the vehicle:

- If a vehicle is already occupied in `parking_slots`, the system identifies that it is parked.
- If no occupied slot is found, it reads the newest matching record from `parking_logs`.
- An entry is rejected when the vehicle is already parked.
- An exit is rejected when the vehicle is not found in the building.
- An entry is performed with a conditional database update only when `is_occupied = false`, reducing the chance of double assignment.

#### 3.4 Staff Operations

Staff can enter the operations area from the landing page.

Demo staff accounts are defined in `src/data.js`:

| Staff ID | Default Name | PIN field in data |
|---|---|---|
| `KBU-SEC-01` | จนท. สมชาย ใจดี | `1234` |
| `KBU-SEC-02` | จนท. วิภา รักษาการณ์ | `1234` |

The current login implementation validates the staff ID and allows an operator name to be entered. The PIN value is present in the demo data but is not currently required by the login modal. This is intended for demonstration and must be replaced with real authentication for production use.

In staff mode, the operator can:

- view every floor and every individual slot;
- see the plate stored in each occupied slot;
- tap an occupied slot to edit or clear it;
- edit the plate and synchronize it to the latest related parking log;
- tap a free slot to manually add a parked vehicle;
- clear an occupied slot as a corrected exit;
- view building-wide free and occupied totals.

### 4. User Flow

#### 4.1 Driver / Public User

1. Open the application.
2. Choose **เข้าสู่อาคารจอดรถ** to open the public overview.
3. Select a floor or view the recommended floor.
4. Scan or open the QR URL belonging to that floor.
5. Enter the plate number and select the province.
6. Confirm the current vehicle status.
7. For entry, select a free slot and confirm.
8. For exit, confirm the **แจ้งนำรถออก** action.

#### 4.2 Staff Member

1. Open the application.
2. Choose **ลงทะเบียนสำหรับเจ้าหน้าที่**.
3. Enter a demo staff ID and optional display name.
4. Select a floor.
5. Tap a slot to view or change its record.
6. Edit, add, or clear a parking record.
7. Return to the overview or log out through **ออกเวร**.

### 5. Architecture

```text
Browser
  ├── React components and local UI state
  ├── URL query parameter for floor QR routing
  ├── localStorage cache for the latest typed plate
  └── Supabase JavaScript SDK
        ├── REST queries and mutations
        ├── PostgreSQL tables
        └── Postgres Realtime subscriptions
```

#### 5.1 Main Source Files

| File | Responsibility |
|---|---|
| `src/main.jsx` | React entry point and application mount |
| `src/App.jsx` | Application state, navigation, database operations, realtime subscription |
| `src/ViewPages.jsx` | Landing page, overview, QR page, staff login, staff console, and reusable UI components |
| `src/data.js` | Supabase client initialization, demo floor data, shifts, and demo staff accounts |
| `src/App.css` | Additional component styles |
| `src/index.css` | Base page styles |
| `src/assets/` | Static image assets |
| `public/` | Public files such as favicon and icons |
| `vite.config.js` | Vite and React plugin configuration |
| `package.json` | Scripts and package dependencies |

### 6. Tech Stack — Complete Summary

| Technology | Version in Manifest | Purpose |
|---|---|---|
| React | `^19.3.1` | Builds the UI using components and hooks such as `useState`, `useEffect`, `useCallback`, and controlled form state |
| React DOM | `^19.3.1` | Mounts React into the browser DOM and handles browser rendering |
| Vite | `^8.4.0` | Provides fast local development, Hot Module Replacement, and optimized production builds |
| `@vitejs/plugin-react` | `^6.3.0` | Enables React JSX transformation and React-specific Vite integration |
| JavaScript ES Modules | Project configured with `"type": "module"` | Uses modern imports/exports across React components and data modules |
| CSS | Native browser CSS | Defines global layout and visual appearance; most application UI is defined through React style objects |
| Supabase JavaScript SDK | `^2.120.0` | Creates the database client, runs table queries, performs mutations, and subscribes to realtime changes |
| Supabase / PostgreSQL | Cloud service configured through environment variables | Stores floors, parking slots, and entry/exit logs |
| Supabase Realtime | Supabase channel + `postgres_changes` | Immediately refreshes connected browsers after floor, slot, or log changes |
| Browser `localStorage` | Web API | Caches the latest plate-input data locally |
| Browser History API | `pushState` and `popstate` | Supports browser navigation for QR floor URLs |
| Google Fonts / Kanit | Loaded by the application | Provides Thai and Latin typography |
| Oxlint | `^1.94.0` | Provides JavaScript lint checks |
| npm | Uses `package-lock.json` | Installs dependencies and runs project scripts |

#### 6.1 External and Browser APIs Used

- `fetch`-based operations are handled internally by Supabase; no separate REST client library is used.
- The Supabase SDK creates PostgreSQL Realtime channels for `floors`, `parking_slots`, and `parking_logs`.
- `window.location.search` and `URLSearchParams` read the QR floor ID.
- `window.history.pushState` removes the floor query parameter when the overview is opened.
- `localStorage` stores the latest parking-plate draft.
- The browser `<svg>` element is used for the landing-page parking illustration.
- Responsive CSS and fixed mobile-first maximum widths adapt the interface to phones and desktop screens.

#### 6.2 Database Tables

The application expects the following Supabase/PostgreSQL tables.

##### `floors`

| Column | Typical Type | Purpose |
|---|---|---|
| `id` | `text` primary key | Floor ID, for example `F3A` |
| `name` | `text` | Display name |
| `sub_label` | `text` | Short floor or zone description |
| `total` | `integer` | Total configured slots |
| `occupied` | `integer` | Current number of occupied slots |
| `updated_at` | `timestamptz` | Optional last update time |

##### `parking_slots`

| Column | Typical Type | Purpose |
|---|---|---|
| `id` | `text` primary key | Unique slot identifier |
| `floor_id` | `text` | Foreign floor reference |
| `slot_code` | `text` | Display code, for example `3A-A1` |
| `sort_index` | `integer` | Display order |
| `is_occupied` | `boolean` | Free/occupied status |
| `plate` | `text` nullable | Currently parked plate |
| `log_id` | `text` nullable | Related parking log ID |
| `updated_at` | `timestamptz` | Optional last update time |

##### `parking_logs`

| Column | Typical Type | Purpose |
|---|---|---|
| `id` | `text` primary key | Operation/log ID |
| `time` | `text` | Thai display time |
| `floor_id` | `text` | Floor ID |
| `floor_name` | `text` | Floor display name |
| `slot_code` | `text` nullable | Assigned or released slot |
| `plate` | `text` | Vehicle plate |
| `vehicle_type` | `text` | Vehicle type |
| `action` | `text` | `IN` or `OUT` |
| `status` | `text` | Log status |
| `created_at` | `bigint` | JavaScript millisecond timestamp |

### 7. Installation and Local Setup

#### 7.1 Requirements

- Node.js 20.19+ or 22.12+
- npm
- A modern browser
- A Supabase project for live data and realtime operation

#### 7.2 Install Dependencies

```powershell
cd C:\path\to\syntaxerror-hackathon-kbu
npm install
```

#### 7.3 Configure Supabase

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Do not commit a `.env` file containing credentials or private keys. The existing `VITE_SUPABASE_ANON_KEY` is intended for client use, but access must still be controlled using Supabase Row Level Security.

If Supabase environment variables are absent, the application can still open using built-in floor totals and demo slot layouts. Database operations and realtime updates will not be available.

#### 7.4 Create the Tables

Run this SQL in the Supabase SQL editor as a starting schema:

```sql
create table if not exists public.floors (
  id text primary key,
  name text not null,
  sub_label text,
  total integer not null default 0,
  occupied integer not null default 0,
  updated_at timestamptz default now()
);

create table if not exists public.parking_slots (
  id text primary key,
  floor_id text not null references public.floors(id),
  slot_code text not null,
  sort_index integer not null default 0,
  is_occupied boolean not null default false,
  plate text,
  log_id text,
  updated_at timestamptz default now(),
  unique (floor_id, slot_code)
);

create table if not exists public.parking_logs (
  id text primary key,
  time text,
  floor_id text references public.floors(id),
  floor_name text,
  slot_code text,
  plate text,
  vehicle_type text,
  action text check (action in ('IN', 'OUT')),
  status text default 'PENDING',
  created_at bigint not null
);

create index if not exists parking_logs_plate_created_at_idx
  on public.parking_logs (plate, created_at desc);

create index if not exists parking_slots_plate_idx
  on public.parking_slots (plate)
  where is_occupied = true;
```

Seed the eight floors:

```sql
insert into public.floors (id, name, sub_label, total, occupied)
values
  ('F3A', 'ชั้น 3A', 'โซนหลักชั้น 3', 20, 0),
  ('F3B', 'ชั้น 3B', 'โซนย่อยชั้น 3', 20, 0),
  ('F4A', 'ชั้น 4A', 'โซนหลักชั้น 4', 20, 0),
  ('F4B', 'ชั้น 4B', 'ชั้นย่อยโซน 4', 20, 0),
  ('F5A', 'ชั้น 5A', 'โซนหลักชั้น 5', 20, 0),
  ('F5B', 'ชั้น 5B', 'โซนย่อยชั้น 5', 20, 0),
  ('F6A', 'ชั้น 6A', 'โซนหลักชั้น 6', 20, 0),
  ('F6B', 'ชั้น 6B', 'โซนย่อยชั้น 6', 20, 0)
on conflict (id) do update
set name = excluded.name,
    sub_label = excluded.sub_label,
    total = excluded.total;
```

Seed 20 slots for each floor:

```sql
insert into public.parking_slots
  (id, floor_id, slot_code, sort_index, is_occupied)
select
  f.id || ':' || n,
  f.id,
  replace(f.id, 'F', '') || '-' || case
    when n <= 10 then 'A' || n::text
    else 'B' || (n - 10)::text
  end,
  n - 1,
  false
from public.floors f
cross join generate_series(1, 20) n
on conflict (floor_id, slot_code) do nothing;
```

Enable Realtime for the tables:

```sql
alter publication supabase_realtime add table public.floors;
alter publication supabase_realtime add table public.parking_slots;
alter publication supabase_realtime add table public.parking_logs;
```

For this demo, allow client operations through RLS:

```sql
alter table public.floors enable row level security;
alter table public.parking_slots enable row level security;
alter table public.parking_logs enable row level security;

create policy "demo floors read" on public.floors
  for select to anon using (true);
create policy "demo floors update" on public.floors
  for update to anon using (true) with check (true);

create policy "demo slots read" on public.parking_slots
  for select to anon using (true);
create policy "demo slots insert" on public.parking_slots
  for insert to anon with check (true);
create policy "demo slots update" on public.parking_slots
  for update to anon using (true) with check (true);
create policy "demo slots delete" on public.parking_slots
  for delete to anon using (true);

create policy "demo logs read" on public.parking_logs
  for select to anon using (true);
create policy "demo logs insert" on public.parking_logs
  for insert to anon with check (true);
create policy "demo logs update" on public.parking_logs
  for update to anon using (true) with check (true);
create policy "demo logs delete" on public.parking_logs
  for delete to anon using (true);
```

> For judging and demonstration, the policies above intentionally allow anonymous database operations. Before a real deployment, replace this with authenticated staff roles and strict policies that restrict updates and deletes.

#### 7.5 Start Development Server

```powershell
npm run dev
```

Vite will print a local URL, normally `http://localhost:5173`.

#### 7.6 Build for Production

```powershell
npm run build
npm run preview
```

The production build is generated in `dist/`.

#### 7.7 Run Lint

```powershell
npm run lint
```

### 8. QR URL Deployment

Create one QR code for each floor URL. Point the QR code to the deployed domain, not a local `localhost` URL.

Example:

```text
https://your-kbu-app.example/?floor=F3A
```

The QR page reads the `floor` value and loads the matching floor. If an unknown floor ID is provided, the application displays a not-found message and offers a link back to the overview.

### 9. Data and Realtime Behavior

- On startup, the application loads floors, slots, and the latest 50 parking logs.
- Supabase changes trigger a full relevant data refresh.
- The floor occupancy count is recalculated from the actual occupied slot rows.
- The public overview and staff console both derive availability from live slot records.
- Entry and exit operations create or update database records in sequence.
- A slot claim is protected by updating only a row that is still free.
- Browser-side local storage does not replace server-side state.

### 10. Security and Production Notes

- This repository is a hackathon/demo implementation.
- Staff access is based on a static client-side account list.
- The PIN is not part of the actual login check.
- The demo Supabase policies allow anonymous reads and writes.
- Do not rely on the current login for secure vehicle or facility operations.
- Before production, implement Supabase Authentication, staff roles, server-side authorization, audit logs, input validation, rate limiting, and a stronger duplicate-operation strategy.
- Never expose private service-role credentials in a browser environment or in `VITE_*` variables.

### 11. Known Limitations

- Staff verification and report functions exist in `App.jsx`, but the current staff console UI does not expose them.
- The app is based on eight fixed floors and 20 slots per floor.
- The plate parser is optimized for Thai-format examples and may need broader validation for real-world use.
- QR code generation is external to the app; this repository provides QR-ready URLs but does not generate QR images.
- Supabase is required for cross-device realtime synchronization.
- Demo fallback slot occupancy is derived from the current floor counter, not a persistent database.

---

## ภาษาไทย

### 1. ภาพรวมโครงการ

**KBU Smart Parking** คือเว็บแอปพลิเคชันสำหรับจัดการที่จอดรถอเนกประสงค์ในอาคารหลายชั้น ใช้สำหรับแสดงจำนวนที่ว่างแบบเรียลไทม์ บันทึกรถเข้าและรถออก และให้เจ้าหน้าที่จัดการช่องจอดผ่านหน้าจอระบบปฏิบัติการ

ระบบรองรับอาคารจอดรถ 8 โซน ดังนี้:

| รหัสชั้น | ชื่อชั้น | โซน |
|---|---|---|
| `F3A` | ชั้น 3A | โซนหลักชั้น 3 |
| `F3B` | ชั้น 3B | โซนย่อยชั้น 3 |
| `F4A` | ชั้น 4A | โซนหลักชั้น 4 |
| `F4B` | ชั้น 4B | โซนย่อยชั้น 4 |
| `F5A` | ชั้น 5A | โซนหลักชั้น 5 |
| `F5B` | ชั้น 5B | โซนย่อยชั้น 5 |
| `F6A` | ชั้น 6A | โซนหลักชั้น 6 |
| `F6B` | ชั้น 6B | โซนย่อยชั้น 6 |

แต่ละชั้นมี 20 ช่อง แบ่งเป็นแถวซ้าย `A` และแถวขวา `B` อย่างละ 10 ช่อง

### 2. วัตถุประสงค์ของระบบ

- แสดงจำนวนที่จอดว่างทั้งอาคารและแยกตามชั้น
- แนะนำชั้นที่มีที่ว่างมากที่สุด
- ให้ผู้ใช้บันทึกเข้าจอดหรือออกจากจอดผ่าน QR ของชั้น
- ป้องกันรถคันเดิมบันทึกเข้าจอดซ้ำ
- ป้องกันผู้ใช้ 2 คนจองช่องเดียวกันพร้อมกัน
- ให้เจ้าหน้าที่แก้ไข เพิ่ม หรือเคลียร์ข้อมูลช่องจอด
- ซิงก์ข้อมูลอัตโนมัติผ่าน Supabase Realtime
- ใช้งานตัวอย่างได้แม้ยังไม่ได้กำหนด Supabase

### 3. ความสามารถหลัก

#### 3.1 หน้าผู้ใช้ / หน้าดูสภาพที่จอด

- แสดงจำนวนที่ว่างรวมทั้งอาคารจากฐานข้อมูลหรือข้อมูลตัวอย่าง
- แสดงสถานะอัปเดตสดหากเชื่อมต่อ Supabase
- แนะนำชั้นที่ว่างมากที่สุด
- เลือกดูผังช่องจอดรายชั้น 8 ชั้น
- แยกช่องว่างและช่องไม่ว่างด้วยสีเขียวและแดง
- หน้านี้เป็นโหมดดูอย่างเดียว ไม่อนุญาตให้บันทึกเข้า-ออก

#### 3.2 หน้าบันทึกผ่าน QR รายชั้น

ระบบรองรับ URL ของแต่ละชั้นในรูปแบบ:

```text
https://YOUR-DOMAIN.example/?floor=F3A
https://YOUR-DOMAIN.example/?floor=F3B
https://YOUR-DOMAIN.example/?floor=F4A
https://YOUR-DOMAIN.example/?floor=F4B
https://YOUR-DOMAIN.example/?floor=F5A
https://YOUR-DOMAIN.example/?floor=F5B
https://YOUR-DOMAIN.example/?floor=F6A
https://YOUR-DOMAIN.example/?floor=F6B
```

ขั้นตอนใช้งาน:

1. เลือกหรือสแกน QR ของชั้นที่ต้องการ
2. กรอกเลขทะเบียนรถ
3. เลือกจังหวัด
4. ระบบตรวจสอบว่ารถจอดอยู่หรือไม่
5. กรณีเข้าจอด ให้แตะเลือกช่องว่าง
6. ยืนยันบันทึกเข้า
7. กรณีนำรถออก ยืนยันปุ่มแจ้งนำรถออก
8. ระบบอัปเดตจำนวนว่างและข้อมูลทุกหน้าจออัตโนมัติ

ตัวอย่างรูปแบบป้ายทะเบียน: `1กข1234 กรุงเทพมหานคร`

ข้อมูลทะเบียนล่าสุดจะถูกเก็บไว้ใน `localStorage` ของเบราว์เซอร์เพื่อให้กู้คืนข้อมูลหลังรีเฟรชได้

#### 3.3 การตรวจสถานะรถและป้องกันข้อมูลซ้ำ

- ตรวจช่องจอดที่มีทะเบียนคันนั้นและสถานะ occupied
- หากไม่พบในช่องจอด จะตรวจจากประวัติ `parking_logs`
- หากรถจอดอยู่แล้ว ระบบไม่อนุญาตให้บันทึกเข้าซ้ำ
- หากรถไม่พบว่าจอดอยู่ ระบบไม่อนุญาตให้บันทึกออก
- การเข้าจอดใช้การอัปเดตเฉพาะช่องที่ยังว่าง เพื่อลดปัญหาการจองช่องเดียวกันพร้อมกัน

#### 3.4 ระบบเจ้าหน้าที่

เจ้าหน้าที่เข้าจากปุ่ม **ลงทะเบียนสำหรับเจ้าหน้าที่** บนหน้าแรก

รหัสทดสอบ:

| รหัสเจ้าหน้าที่ | ชื่อเริ่มต้น | PIN ในข้อมูลตัวอย่าง |
|---|---|---|
| `KBU-SEC-01` | จนท. สมชาย ใจดี | `1234` |
| `KBU-SEC-02` | จนท. วิภา รักษาการณ์ | `1234` |

ระบบปัจจุบันตรวจจากรหัสเจ้าหน้าที่ และอนุญาตให้กรอกชื่อผู้ปฏิบัติงานเพิ่มเติม ส่วน PIN ที่เก็บในไฟล์ข้อมูลยังไม่ได้นำมาใช้ตรวจสอบในหน้า login ซึ่งเหมาะสำหรับการสาธิตเท่านั้นและต้องเปลี่ยนเป็น Authentication จริงก่อนใช้งานระดับ production

เจ้าหน้าที่สามารถ:

- ดูสถานะช่องจอดทุกชั้น
- ดูทะเบียนรถในช่องที่มีรถ
- แตะช่องที่ไม่ว่างเพื่อแก้ทะเบียนหรือคืนช่องว่าง
- แตะช่องว่างเพื่อบันทึกว่ามีรถจอด
- คำนวณยอดว่างและไม่ว่างทั้งอาคาร
- ออกจากระบบปฏิบัติงาน

### 4. ขั้นตอนใช้งานสำหรับคณะกรรมการ

1. ติดตั้งและรันโปรเจกต์ตามหัวข้อ Setup
2. เปิดหน้า `/` เพื่อดูหน้า Landing Page และกดเข้าดูที่จอด
3. เลือกชั้น เช่น F3A เพื่อดูผังช่อง
4. เปิด QR รายชั้นด้วย URL `/?floor=F3A`
5. กรอกทะเบียนทดสอบ เลือกจังหวัด และเลือกช่องว่าง
6. กดยืนยันเข้าจอด เพื่อทดสอบการอัปเดตฐานข้อมูล
7. กดยืนยันนำรถออก เพื่อทดสอบการคืนช่อง
8. เปิดหน้าระบบเจ้าหน้าที่และทดสอบแก้ไขหรือลบข้อมูลช่อง
9. เปิดหลายแท็บและสังเกตว่าข้อมูลอัปเดตผ่าน Realtime

### 5. โครงสร้างระบบ

```text
เบราว์เซอร์
  ├── React Components และ Local UI State
  ├── URL Query Parameter สำหรับระบุชั้น
  ├── localStorage เก็บทะเบียนรถล่าสุด
  └── Supabase JavaScript SDK
        ├── Query และ Mutation ตารางข้อมูล
        ├── PostgreSQL Database
        └── Supabase Realtime
```

ไฟล์สำคัญ:

| ไฟล์ | หน้าที่ |
|---|---|
| `src/main.jsx` | จุดเริ่มต้นของ React และ mount แอป |
| `src/App.jsx` | State หลัก, การทำงานฐานข้อมูล, Navigation และ Realtime |
| `src/ViewPages.jsx` | หน้า Landing, หน้าดูที่ว่าง, หน้า QR, หน้า login และหน้าเจ้าหน้าที่ |
| `src/data.js` | เชื่อมต่อ Supabase, ข้อมูลชั้นตัวอย่าง, รอบเวร และเจ้าหน้าที่ทดสอบ |
| `src/App.css` | CSS เพิ่มเติมของ component |
| `src/index.css` | CSS พื้นฐาน |
| `src/assets/` | รูปภาพภายในโปรเจกต์ |
| `public/` | ไฟล์สาธารณะ เช่น favicon และ icons |
| `vite.config.js` | ตั้งค่า Vite และ React plugin |
| `package.json` | คำสั่งรันและรายการ dependencies |

### 6. สรุป Tech Stack อย่างละเอียด

| เทคโนโลยี | เวอร์ชันใน manifest | ใช้ทำอะไร |
|---|---|---|
| React | `^19.3.1` | สร้าง UI แบบ Component ใช้ Hooks `useState`, `useEffect`, `useCallback` และจัดการ Form |
| React DOM | `^19.3.1` | นำ React ไปแสดงใน DOM ของเบราว์เซอร์ |
| Vite | `^8.4.0` | Dev server, Hot Module Replacement และสร้าง production build |
| `@vitejs/plugin-react` | `^6.3.0` | เพิ่มการรองรับ JSX และ React สำหรับ Vite |
| JavaScript ES Modules | ตั้งค่า `"type": "module"` | Import/Export ไฟล์อย่างเป็นระบบ |
| CSS | CSS ของเบราว์เซอร์ | ใช้จัด layout สี ขอบ shadow และ responsive มือถือ |
| Supabase JavaScript SDK | `^2.120.0` | เชื่อมต่อฐานข้อมูล บันทึกข้อมูลและรับข้อมูล Realtime |
| Supabase / PostgreSQL | Cloud | เก็บข้อมูลชั้น ช่องจอด และประวัติเข้าออก |
| Supabase Realtime | `postgres_changes` | รีเฟรชหน้าจอทันทีเมื่อข้อมูลชั้น ช่องจอดหรือ Log เปลี่ยน |
| Browser `localStorage` | Web API | เก็บทะเบียนรถล่าสุดในเครื่อง |
| Browser History API | `pushState`, `popstate` | จัดการ URL ของชั้นที่เปิดด้วย QR |
| Google Fonts / Kanit | โหลดระหว่างรัน | ฟอนต์สำหรับ UI ภาษาไทยและอังกฤษ |
| Oxlint | `^1.94.0` | ตรวจ lint ของ JavaScript |
| npm | ใช้ `package-lock.json` | ติดตั้งแพ็กเกจและรันคำสั่ง |

นอกจากนั้นระบบใช้ `URLSearchParams` อ่านค่ารหัสชั้นจาก query string ใช้ `<svg>` วาดภาพอาคารในหน้า Landing และใช้ฟังก์ชันของเบราว์เซอร์เพื่อจัดการหน้าจอมือถือและเดสก์ท็อป

### 7. ตารางฐานข้อมูล

#### `floors`

เก็บข้อมูลชั้น จำนวนช่องรวม และจำนวนที่ถูกใช้งาน

| คอลัมน์ | ประเภท | หน้าที่ |
|---|---|---|
| `id` | `text` primary key | รหัสชั้น เช่น `F3A` |
| `name` | `text` | ชื่อชั้นที่แสดง |
| `sub_label` | `text` | คำอธิบายโซน |
| `total` | `integer` | จำนวนช่องทั้งหมด |
| `occupied` | `integer` | จำนวนช่องที่มีรถ |
| `updated_at` | `timestamptz` | เวลาอัปเดตล่าสุด |

#### `parking_slots`

เก็บสถานะและทะเบียนรถของแต่ละช่อง

| คอลัมน์ | ประเภท | หน้าที่ |
|---|---|---|
| `id` | `text` primary key | รหัสช่อง |
| `floor_id` | `text` | รหัสชั้น |
| `slot_code` | `text` | รหัสแสดง เช่น `3A-A1` |
| `sort_index` | `integer` | ลำดับแสดง |
| `is_occupied` | `boolean` | มีรถหรือไม่ |
| `plate` | `text` nullable | เลขทะเบียน |
| `log_id` | `text` nullable | รหัส Log ล่าสุด |
| `updated_at` | `timestamptz` | เวลาอัปเดต |

#### `parking_logs`

เก็บประวัติรถเข้าและรถออก

| คอลัมน์ | ประเภท | หน้าที่ |
|---|---|---|
| `id` | `text` primary key | รหัส log |
| `time` | `text` | เวลาแสดงเป็นภาษาไทย |
| `floor_id` | `text` | รหัสชั้น |
| `floor_name` | `text` | ชื่อชั้น |
| `slot_code` | `text` nullable | ช่องจอด |
| `plate` | `text` | ทะเบียน |
| `vehicle_type` | `text` | ประเภทรถ |
| `action` | `text` | `IN` หรือ `OUT` |
| `status` | `text` | สถานะการตรวจสอบ |
| `created_at` | `bigint` | Timestamp ของ JavaScript |

### 8. การติดตั้งและใช้งาน

#### 8.1 ความต้องการ

- Node.js 20.19+ หรือ 22.12+
- npm
- เว็บเบราว์เซอร์รุ่นใหม่
- Supabase Project สำหรับข้อมูลสดและ Realtime

#### 8.2 ติดตั้งแพ็กเกจ

```powershell
cd C:\path\to\syntaxerror-hackathon-kbu
npm install
```

#### 8.3 ตั้งค่า Environment

สร้างไฟล์ `.env` ที่ root ของโปรเจกต์:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

อย่า commit ไฟล์ `.env` หรือ key ลับ โดยต้องควบคุมสิทธิ์การเข้าถึงด้วย Supabase Row Level Security

หากไม่มี `.env` แอปยังเปิดหน้า demo ได้ แต่จะไม่สามารถบันทึกข้อมูลหรือรับข้อมูล Realtime ได้

#### 8.4 สร้างตารางฐานข้อมูล

เปิด SQL Editor ใน Supabase และรันคำสั่งต่อไปนี้:

```sql
create table if not exists public.floors (
  id text primary key,
  name text not null,
  sub_label text,
  total integer not null default 0,
  occupied integer not null default 0,
  updated_at timestamptz default now()
);

create table if not exists public.parking_slots (
  id text primary key,
  floor_id text not null references public.floors(id),
  slot_code text not null,
  sort_index integer not null default 0,
  is_occupied boolean not null default false,
  plate text,
  log_id text,
  updated_at timestamptz default now(),
  unique (floor_id, slot_code)
);

create table if not exists public.parking_logs (
  id text primary key,
  time text,
  floor_id text references public.floors(id),
  floor_name text,
  slot_code text,
  plate text,
  vehicle_type text,
  action text check (action in ('IN', 'OUT')),
  status text default 'PENDING',
  created_at bigint not null
);

create index if not exists parking_logs_plate_created_at_idx
  on public.parking_logs (plate, created_at desc);

create index if not exists parking_slots_plate_idx
  on public.parking_slots (plate)
  where is_occupied = true;
```

เพิ่มชั้นทั้ง 8 ชั้น:

```sql
insert into public.floors (id, name, sub_label, total, occupied)
values
  ('F3A', 'ชั้น 3A', 'โซนหลักชั้น 3', 20, 0),
  ('F3B', 'ชั้น 3B', 'โซนย่อยชั้น 3', 20, 0),
  ('F4A', 'ชั้น 4A', 'โซนหลักชั้น 4', 20, 0),
  ('F4B', 'ชั้น 4B', 'ชั้นย่อยโซน 4', 20, 0),
  ('F5A', 'ชั้น 5A', 'โซนหลักชั้น 5', 20, 0),
  ('F5B', 'ชั้น 5B', 'โซนย่อยชั้น 5', 20, 0),
  ('F6A', 'ชั้น 6A', 'โซนหลักชั้น 6', 20, 0),
  ('F6B', 'ชั้น 6B', 'โซนย่อยชั้น 6', 20, 0)
on conflict (id) do update
set name = excluded.name,
    sub_label = excluded.sub_label,
    total = excluded.total;
```

เพิ่ม 20 ช่องของทุกชั้น:

```sql
insert into public.parking_slots
  (id, floor_id, slot_code, sort_index, is_occupied)
select
  f.id || ':' || n,
  f.id,
  replace(f.id, 'F', '') || '-' || case
    when n <= 10 then 'A' || n::text
    else 'B' || (n - 10)::text
  end,
  n - 1,
  false
from public.floors f
cross join generate_series(1, 20) n
on conflict (floor_id, slot_code) do nothing;
```

เปิด Realtime:

```sql
alter publication supabase_realtime add table public.floors;
alter publication supabase_realtime add table public.parking_slots;
alter publication supabase_realtime add table public.parking_logs;
```

สำหรับ demo อนุญาตให้เรียกฐานข้อมูลแบบ anonymous:

```sql
alter table public.floors enable row level security;
alter table public.parking_slots enable row level security;
alter table public.parking_logs enable row level security;

create policy "demo floors read" on public.floors
  for select to anon using (true);
create policy "demo floors update" on public.floors
  for update to anon using (true) with check (true);

create policy "demo slots read" on public.parking_slots
  for select to anon using (true);
create policy "demo slots insert" on public.parking_slots
  for insert to anon with check (true);
create policy "demo slots update" on public.parking_slots
  for update to anon using (true) with check (true);
create policy "demo slots delete" on public.parking_slots
  for delete to anon using (true);

create policy "demo logs read" on public.parking_logs
  for select to anon using (true);
create policy "demo logs insert" on public.parking_logs
  for insert to anon with check (true);
create policy "demo logs update" on public.parking_logs
  for update to anon using (true) with check (true);
create policy "demo logs delete" on public.parking_logs
  for delete to anon using (true);
```

> Policy ข้างต้นตั้งใจใช้เพื่อ demo และ hackathon ก่อน deploy จริงต้องเปลี่ยนเป็น Supabase Authentication, Staff role และจำกัดสิทธิ์ทุกตาราง

#### 8.5 รันเซิร์ฟเวอร์สำหรับพัฒนา

```powershell
npm run dev
```

เปิด URL ที่ Vite แสดง เช่น `http://localhost:5173`

#### 8.6 สร้าง Production Build

```powershell
npm run build
npm run preview
```

ไฟล์ build จะอยู่ในโฟลเดอร์ `dist/`

#### 8.7 รันการตรวจสอบโค้ด

```powershell
npm run lint
```

### 9. การทำ QR สำหรับชั้น

สร้าง QR แยกอย่างละหนึ่งสำหรับแต่ละชั้น และใช้โดเมน production แทน `localhost`

ตัวอย่าง:

```text
https://your-kbu-app.example/?floor=F3A
```

โปรเจกต์นี้ได้ URL สำหรับ QR พร้อมใช้งาน แต่ไม่ได้สร้างไฟล์รูป QR ให้โดยอัตโนมัติ ต้องใช้เครื่องมือสร้าง QR เพิ่มเติม

### 10. การทำงานของข้อมูลและ Realtime

- ตอนเริ่มระบบ โหลดข้อมูลชั้น, ช่องจอด และ Log ล่าสุด 50 รายการ
- เมื่อฐานข้อมูลเปลี่ยน ระบบทำการโหลดข้อมูลที่เกี่ยวข้องใหม่
- จำนวน occupied ของชั้นคำนวณจากจำนวนช่องจริงที่มีรถ
- หน้าผู้ใช้และหน้าผู้ดูแลใช้ข้อมูลช่องจอดเดียวกัน
- การเข้าจอดและออกจอดบันทึกและอัปเดตสถานะเป็นลำดับ
- การจองช่องใช้เงื่อนไขว่า `is_occupied=false`
- `localStorage` เป็นเพียง cache บนเครื่อง ไม่ใช่แหล่งข้อมูลหลัก

### 11. ข้อควรระวังด้านความปลอดภัย

- โปรเจกต์นี้เป็นระบบ demo สำหรับ hackathon
- Login เจ้าหน้าที่เก็บแบบ static client-side
- PIN ยังไม่มีผลกับกระบวนการ login
- Supabase policy ตัวอย่างอนุญาต anonymous
- ก่อนใช้งานจริงต้องเพิ่ม Supabase Authentication, Staff role, authorization, audit log, validation และ rate limiting
- ห้ามใส่ service-role key หรือ secret ใด ๆ ใน browser environment หรือตัวแปร `VITE_*`

### 12. ข้อจำกัดปัจจุบัน

- มีฟังก์ชันตรวจสอบ Log และส่งรายงานใน `App.jsx` แต่หน้าจอ Staff ยังไม่แสดงฟังก์ชันเหล่านี้
- ระบบจำกัดไว้ที่ 8 ชั้น ชั้นละ 20 ช่อง
- ตัวแยกทะเบียนรถรองรับรูปแบบภาษาไทยเป็นหลัก อาจต้องปรับเพิ่มสำหรับป้ายพิเศษ
- ไม่ได้มี library สร้าง QR; README ให้ URL ที่สามารถนำไปสร้าง QR ได้
- ต้องเชื่อม Supabase เพื่อซิงก์ข้ามอุปกรณ์แบบ Real-time
- โหมด fallback ใช้ floor counter สำหรับแสดง occupancy และไม่เก็บข้อมูลถาวร
