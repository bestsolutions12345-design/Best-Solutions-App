// Security tests for the database: runs every migration in an in-memory Postgres (PGlite)
// with stand-ins for Supabase auth, then checks who can read / change what.
// Run: pnpm db:test
import { PGlite } from "@electric-sql/pglite"
import { readFileSync, readdirSync } from "node:fs"
const dir = new URL("../supabase/migrations", import.meta.url)
const db = new PGlite()
const stub = `
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema public, auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
create publication supabase_realtime;
`
await db.exec(stub)
for (const f of readdirSync(dir).sort()) { await db.exec(readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), "utf8")); console.log("applied", f) }

let fails = 0
const ok = (name, cond) => { console.log(cond ? "PASS" : "FAIL", name); if (!cond) fails++ }
const as = async (uid, sql) => {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid ?? ""}', false);`)
  if (uid) await db.exec("set role authenticated")
  try { return await db.query(sql) } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);") }
}
const throws = async (uid, sql) => { try { await as(uid, sql); return false } catch (e) { return e.message } }

const C = "11111111-1111-1111-1111-111111111111", P = "22222222-2222-2222-2222-222222222222", X = "33333333-3333-3333-3333-333333333333", A = "44444444-4444-4444-4444-444444444444", C2 = "55555555-5555-5555-5555-555555555555"
await db.exec(`insert into auth.users values
 ('${C}','c@x.com','{"full_name":"Hiral Patel","phone":"+91 98250 41234","app":"customer"}'),
 ('${P}','p@x.com','{"full_name":"Rajesh Parmar","phone":"9876543210","app":"partner"}'),
 ('${X}','x@x.com','{"full_name":"Sneaky","app":"admin"}'),
 ('${A}','a@x.com','{"full_name":"Owner"}'),
 ('${C2}','c2@x.com','{"full_name":"Other Customer"}')`)

let r = await db.query(`select id, role, full_name, phone from public.profiles order by email`)
ok("customer profile + phone cleaned", r.rows.find(x => x.id === C)?.phone === "9825041234")
ok("partner role", r.rows.find(x => x.id === P)?.role === "partner")
ok("app=admin signs up as customer", r.rows.find(x => x.id === X)?.role === "customer")
ok("customer code", (await db.query(`select customer_code from public.customers where id='${C}'`)).rows[0].customer_code === "BSC-00001")
ok("partner row", (await db.query(`select partner_code from public.partners where id='${P}'`)).rows[0].partner_code === "BSP-00001")
ok("catalog seeded", (await db.query(`select count(*)::int n from public.services`)).rows[0].n === 35)

// make owner admin (SQL editor = no auth uid)
await db.exec(`update public.profiles set role='admin' where id='${A}'`)

// anon reads catalogue
await db.exec("set role anon"); ok("anon reads services", (await db.query("select count(*)::int n from public.services")).rows[0].n === 35)
ok("anon cannot read profiles", await (async () => { try { await db.query("select * from public.profiles"); return false } catch { return true } })()); await db.exec("reset role")

// customer
ok("customer sees only own profile", (await as(C, "select id from public.profiles")).rows.length === 1)
ok("customer cannot make self admin", !!(await throws(C, `update public.profiles set role='admin' where id='${C}'`)))
ok("customer can edit name", (await as(C, `update public.profiles set full_name='Hiral P' where id='${C}' returning id`)).rows.length === 1)
ok("customer cannot verify self", (await as(C, `update public.customers set whatsapp_verified=true where id='${C}' returning id`)).rows.length === 0)
ok("customer asks number check", (await as(C, `insert into public.number_checks (customer_id, phone, code) values ('${C}','9825041234','1234') returning id`)).rows.length === 1)
ok("customer cannot fake verified check", !!(await throws(C, `insert into public.number_checks (customer_id, phone, code, status) values ('${C2}','9825041234','1234','verified')`)))
ok("customer adds address", (await as(C, `insert into public.addresses (customer_id, house, area, pincode) values ('${C}','12 Shanti','Vallabh Vidyanagar','388120') returning id`)).rows.length === 1)
ok("customer cannot add address for other", !!(await throws(C, `insert into public.addresses (customer_id, house, area, pincode) values ('${C2}','x','y','388120')`)))
ok("customer cannot insert booking directly", !!(await throws(C, `insert into public.bookings (customer_id, service_id, service_name, address_text, work_day) values ('${C}','electrician','E','addr', current_date)`)))
ok("customer cannot read partners", (await as(C, "select * from public.partners")).rows.length === 0)

// partner
ok("partner cannot go online in draft", !!(await throws(P, `update public.partners set online=true where id='${P}'`)))
ok("partner cannot self-approve", !!(await throws(P, `update public.partners set status='approved' where id='${P}'`)))
ok("partner submits", (await as(P, `update public.partners set status='submitted', service_ids='{electrician}' where id='${P}' returning submitted_at`)).rows[0]?.submitted_at != null)
ok("partner cannot edit other partner", (await as(P, `update public.partners set upi_id='x@y' where id <> '${P}' returning id`)).rows.length === 0)

// admin
ok("admin sees all profiles", (await as(A, "select id from public.profiles")).rows.length === 5)
ok("admin approves partner", (await as(A, `update public.partners set status='approved', reviewed_by='${A}', reviewed_at=now() where id='${P}' returning id`)).rows.length === 1)
ok("approved partner goes online", (await as(P, `update public.partners set online=true where id='${P}' returning online`)).rows[0]?.online === true)
ok("non-admin staff cannot change roles", await (async () => { await db.exec(`update public.profiles set role='staff' where id='${X}'`); return !!(await throws(X, `update public.profiles set role='admin' where id='${X}'`)) })())
ok("staff verifies number", (await as(X, `update public.number_checks set status='verified', reviewed_by='${X}', reviewed_at=now() where customer_id='${C}' returning id`)).rows.length === 1)
ok("admin edits price", (await as(A, `update public.services set price=159 where id='electrician' returning price`)).rows[0]?.price === 159)
ok("customer cannot edit price", (await as(C, `update public.services set price=1 where id='electrician' returning price`)).rows.length === 0)

// bookings + OTP privacy (rows created as server would)
await db.exec(`insert into public.bookings (id, customer_id, partner_id, service_id, service_name, address_text, work_day, status) values ('BS-1','${C}','${P}','electrician','Electrician Visit','addr',current_date,'completed'), ('BS-2','${C2}',null,'plumber','Plumber Visit','addr',current_date,'requested');
 insert into public.booking_otps values ('BS-1','1234','5678'), ('BS-2','1111','2222');
 insert into public.booking_events (booking_id, kind) values ('BS-1','booked'), ('BS-2','booked');`)
ok("customer sees own booking only", (await as(C, "select id from public.bookings")).rows.map(x => x.id).join() === "BS-1")
ok("customer sees own OTP only", (await as(C, "select booking_id from public.booking_otps")).rows.map(x => x.booking_id).join() === "BS-1")
ok("partner sees assigned booking", (await as(P, "select id from public.bookings")).rows.map(x => x.id).join() === "BS-1")
ok("partner NEVER sees OTP", (await as(P, "select * from public.booking_otps")).rows.length === 0)
ok("partner cannot mark paid directly", (await as(P, "update public.bookings set paid=true returning id")).rows.length === 0)
ok("events follow booking visibility", (await as(C, "select booking_id from public.booking_events")).rows.length === 1)
ok("chat closed on completed booking", !!(await throws(C, `insert into public.chat_messages (booking_id, sender_id, body) values ('BS-1','${C}','hi')`)))
ok("review own completed booking", (await as(C, `insert into public.reviews (booking_id, customer_id, partner_id, service_id, rating) values ('BS-1','${C}','${P}','electrician',5) returning id`)).rows.length === 1)
ok("review with wrong service blocked", !!(await throws(C2, `insert into public.reviews (booking_id, customer_id, partner_id, service_id, rating) values ('BS-2','${C2}',null,'plumber',5)`)))
ok("ticket + office note hidden", await (async () => {
  await as(C, `insert into public.tickets (id, customer_id, booking_id, issue) values ('T-9','${C}','BS-1','Late')`)
  await as(A, `insert into public.ticket_messages (ticket_id, author_id, kind, body) values ('T-9','${A}','note','internal'), ('T-9','${A}','office','We will call')`)
  return (await as(C, "select kind from public.ticket_messages")).rows.map(x => x.kind).join() === "office"
})())
console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED")
process.exit(fails ? 1 : 0)
