import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
const companySchema=z.object({id:z.string().uuid().optional(),name:z.string().trim().min(2).max(100),manager:z.string().max(100),username:z.string().regex(/^[a-zA-Z0-9_.-]{3,40}$/),email:z.email(),phone:z.string().max(30),address:z.string().max(250),tax:z.string().max(50),creditLimit:z.number().min(0).max(10000000),active:z.boolean(),payment:z.enum(['both','instant','deferred']),password:z.string().min(8).max(128).optional()});
export const getWorkspace = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:admin}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 const [c,b]=await Promise.all([context.supabase.from('transport_companies').select('*').order('created_at',{ascending:false}),context.supabase.from('transport_bookings').select('*').order('created_at',{ascending:false})]);
 if(c.error||b.error)throw new Error('تعذر تحميل البيانات');
 return {admin:!!admin,companies:(c.data??[]).map(r=>({id:r.id,name:r.name,manager:r.manager,username:r.username,email:r.email,phone:r.phone,address:r.address,tax:r.tax,creditLimit:Number(r.credit_limit),active:r.active,payment:r.payment as 'both'|'instant'|'deferred'})),bookings:(b.data??[]).map(r=>({id:r.code,dbId:r.id,companyId:r.company_id,trip:r.trip,bus:r.bus,seats:r.seats,total:Number(r.total),paid:Number(r.paid),status:r.status as 'pending'|'confirmed'|'rejected'|'cancelled',method:r.method as 'instant'|'deferred',due:r.due??'',date:r.travel_date}))};
});
export const saveCompany = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(companySchema).handler(async({data,context})=>{
 const {data:admin}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!admin)throw new Error('غير مصرح');
 const row={name:data.name,manager:data.manager,username:data.username.toLowerCase(),email:data.email,phone:data.phone,address:data.address,tax:data.tax,credit_limit:data.creditLimit,active:data.active,payment:data.payment};
 if(data.id){const {error}=await context.supabase.from('transport_companies').update(row).eq('id',data.id);if(error)throw new Error('تعذر تحديث الشركة');return;}
 if(!data.password)throw new Error('كلمة المرور مطلوبة');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:created,error}=await supabaseAdmin.auth.admin.createUser({email:data.email,password:data.password,email_confirm:true});
 if(error||!created.user)throw new Error('تعذر إنشاء الحساب؛ تحقق من عدم تكرار البريد');
 const {error:insertError}=await context.supabase.from('transport_companies').insert({...row,user_id:created.user.id});
 if(insertError){await supabaseAdmin.auth.admin.deleteUser(created.user.id);throw new Error('تعذر إنشاء الشركة؛ تحقق من عدم تكرار اسم المستخدم');}
 const {error:roleError}=await supabaseAdmin.from('user_roles').insert({user_id:created.user.id,role:'company'});
 if(roleError)throw new Error('تم إنشاء الحساب لكن تعذر تعيين الدور');
});
export const decide = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),accept:z.boolean()})).handler(async({data,context})=>{
 const {error}=await context.supabase.rpc('decide_transport_booking',{_id:data.id,_accept:data.accept});if(error)throw new Error('تعذر اتخاذ القرار؛ تحقق من الائتمان وتوافر المقاعد');
});
export const login = createServerFn({method:'POST'}).inputValidator(z.object({identifier:z.string().trim().min(3).max(255),password:z.string().min(1).max(128)})).handler(async({data})=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 let email=data.identifier.toLowerCase();
 if(!email.includes('@')){const {data:c}=await supabaseAdmin.from('transport_companies').select('email,active').eq('username',email).maybeSingle();if(!c?.active)throw new Error('بيانات الدخول غير صحيحة أو الحساب موقوف');email=c.email;}
 const key=process.env['SUPABASE_PUBLISHABLE_KEY'];const url=process.env['SUPABASE_URL'];if(!key||!url)throw new Error('الخدمة غير متاحة');
 const auth=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 const {data:result,error}=await auth.auth.signInWithPassword({email,password:data.password});if(error||!result.session)throw new Error('بيانات الدخول غير صحيحة أو الحساب موقوف');
 const {data:company}=await supabaseAdmin.from('transport_companies').select('active').eq('user_id',result.user.id).maybeSingle();
 if(company&&!company.active)throw new Error('بيانات الدخول غير صحيحة أو الحساب موقوف');
 return {access_token:result.session.access_token,refresh_token:result.session.refresh_token};
});
export const claimOwner = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data,error}=await context.supabase.auth.getUser();
 if(error||data.user?.email?.toLowerCase()!=='sapet1980@gmail.com'||!data.user.email_confirmed_at)throw new Error('هذا الحساب غير مخصص للإدارة الرئيسية');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {error:roleError}=await supabaseAdmin.from('user_roles').upsert({user_id:context.userId,role:'admin'},{onConflict:'user_id,role'});if(roleError)throw new Error('تعذر تفعيل الإدارة');
});
export const inviteOwner = createServerFn({method:'POST'}).inputValidator(z.object({origin:z.url()})).handler(async({data})=>{
 const url=new URL(data.origin);const allowed=url.hostname==='localhost'||url.hostname==='id-preview--0acde872-e90c-47aa-ab61-81f222d7e839.lovable.app'||url.hostname==='0acde872-e90c-47aa-ab61-81f222d7e839.lovable.app';
 if(!allowed)throw new Error('عنوان غير معتمد');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {error}=await supabaseAdmin.auth.admin.inviteUserByEmail('sapet1980@gmail.com',{redirectTo:`${url.origin}/reset-password`});
 if(error)throw new Error('تعذر إرسال دعوة جديدة؛ إذا سبق تفعيل الحساب، استخدم استعادة كلمة المرور');
 return {ok:true};
});
