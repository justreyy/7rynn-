create table settings(id int primary key default 1 check(id=1),site_title text,hero_title text,description text,about text,donate_title text,donate_url text,donate_note text);
create table projects(id uuid primary key default gen_random_uuid(),name text not null,summary text,image_url text,version text,download_url text,download_label text default 'Download',sort int default 0,published bool default true);
create table changelog(id uuid primary key default gen_random_uuid(),version text,title text not null,body text,date date default current_date);
create table socials(id uuid primary key default gen_random_uuid(),platform text not null,url text,sort int default 0);
create table faqs(id uuid primary key default gen_random_uuid(),question text not null,answer text,sort int default 0);

do $$ declare t text; begin
foreach t in array array['settings','projects','changelog','socials','faqs'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy "read" on %I for select using (true)',t);
  execute format('create policy "write" on %I for all to authenticated using (true) with check (true)',t);
end loop; end $$;

insert into settings values(1,'7rynn','Aplikasi dan project kecil, dibuat dengan rapi.','Halo, saya 7rynn. Di sini saya mengumpulkan aplikasi dan project buatan saya, lengkap dengan link download dan kabar update terbaru.','Saya membuat aplikasi yang simpel dan mudah dipakai. Semua project tersedia di halaman ini.','Dukung 7rynn','','Donasi bersifat sukarela dan membantu project tetap berjalan.');
insert into socials(platform,url,sort) values('TikTok','https://tiktok.com/@',1),('WhatsApp','https://wa.me/',2),('Telegram','https://t.me/',3);
insert into faqs(question,answer,sort) values('Apakah aplikasinya gratis?','Ya, semua aplikasi di sini bisa diunduh gratis.',1),('Bagaimana melaporkan bug?','Hubungi lewat WhatsApp atau Telegram di bagian sosial media.',2);

insert into storage.buckets(id,name,public) values('media','media',true) on conflict do nothing;
create policy "media read" on storage.objects for select using(bucket_id='media');
create policy "media write" on storage.objects for all to authenticated using(bucket_id='media') with check(bucket_id='media');
