import { Panel, TextField } from "../../components/ui";
import { login } from "./actions";
import { getActiveUser } from "../../lib/session";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; changed?: string }> }) {
  const user = await getActiveUser();
  if (user) redirect(user.mustChangePassword ? "/change-password" : "/dashboard");
  const { error, changed } = await searchParams;
  const configured = Boolean(process.env.AUTH_SECRET && process.env.DATABASE_URL);
  return <main className="login-shell"><Panel><p className="brand">ATHLETE<span>OS</span></p><h1 className="login-title">ورود به حساب کاربری</h1><p className="muted">با حساب مستقل ورزشکار یا مربی وارد شوید.</p>
    {!configured && <p className="field-error" role="status">اتصال حساب‌ها هنوز توسط مدیر تنظیم نشده است.</p>}
    {changed && <p role="status">رمز تغییر کرد؛ با رمز جدید وارد شوید.</p>}
    <form action={login}>
      <TextField id="email" name="email" label="ایمیل" type="email" dir="ltr" autoComplete="username" required maxLength={254} disabled={!configured}/>
      <TextField id="password" name="password" label="رمز عبور" type="password" autoComplete="current-password" required maxLength={128} disabled={!configured}/>
      {error && <p className="field-error" role="alert">{error === "unavailable" ? "ورود فعلاً در دسترس نیست." : "ورود انجام نشد. اطلاعات را بررسی کنید یا چند دقیقه دیگر تلاش کنید."}</p>}
      <button className="button primary" type="submit" disabled={!configured}>ورود</button>
    </form>
  </Panel></main>;
}
