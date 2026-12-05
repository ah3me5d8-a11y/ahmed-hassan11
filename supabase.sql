-- جدول اختياري. لو عندك جدول قائم فعدّل أسماء الأعمدة في دالة save() داخل ocr.js بدل إنشاء جدول جديد.
create table if not exists public.applicants(
 id uuid primary key default gen_random_uuid(),
 name_ar text not null, name_en text, address text,
 national_id char(14) not null, birth_date date, governorate text, card_expiry date,
 has_license boolean, plate_no text, license_no text, license_expiry date,
 zone text, hire_type text, created_at timestamptz default now());
alter table public.applicants enable row level security;
-- المفتاح العام (anon) يُسمح له بالإضافة فقط، لا قراءة ولا تعديل ولا حذف:
create policy "anon insert only" on public.applicants for insert to anon with check (true);
