"use client";
import { useState } from "react";
import { Modal } from "../../../components/dialog";
import { ActionLink, Button, PageHeading, Panel } from "../../../components/ui";
export default function SettingsPage() {
  const [open, setOpen] = useState(false);
  return <><PageHeading title="تنظیمات" description="مدیریت حساب و دسترسی‌ها"/>
    <Panel title="حساب کاربری"><div className="setting-row"><div><h3>حساب مستقل</h3><p className="muted">احراز هویت هنوز فعال نیست.</p></div><ActionLink href="/login">صفحه ورود</ActionLink></div><div className="setting-row"><div><h3>مدیریت دسترسی مربی</h3><p className="muted">بعد از پیاده‌سازی کنترل دسترسی در دسترس ورزشکار قرار می‌گیرد.</p></div></div></Panel>
    <Panel title="تنظیمات نمایش"><div className="setting-row"><span>زبان</span><span>فارسی</span></div><div className="setting-row"><span>تقویم</span><span>شمسی</span></div><div className="setting-row"><span>منطقه زمانی</span><span>تهران</span></div><div className="setting-row"><span>درباره این نسخه</span><Button onClick={() => setOpen(true)}>جزئیات</Button></div></Panel>
    <Modal open={open} onClose={() => setOpen(false)} title="درباره محیط آزمایشی"><p className="muted">این نسخه صرفاً پوسته رابط کاربری است؛ هیچ اطلاعات شخصی وارد یا ذخیره نمی‌شود. ورود، برنامه تمرینی و مسابقات در مراحل بعد فعال خواهند شد.</p><div className="dialog-actions"><Button onClick={() => setOpen(false)}>بستن</Button></div></Modal>
  </>;
}
