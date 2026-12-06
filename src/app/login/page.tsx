import { SignedOut } from "../../components/pwa";
import { Brand } from "../../components/app-shell";
import { PasswordField } from "../../components/password-field";
import { Panel, TextField } from "../../components/ui";
import { login } from "./actions";
import { getActiveUser } from "../../lib/session";
import { redirect } from "next/navigation";
import { authFlowPath, safeShareReturnTo } from "../../lib/activity-sharing";
export const dynamic = "force-dynamic";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; changed?: string; signedOut?: string; returnTo?: string | string[] }> }) {
  const { error, changed, signedOut, returnTo: requested } = await searchParams;
  const returnTo = safeShareReturnTo(requested);
  const user = await getActiveUser();
  if (user) redirect(user.mustChangePassword ? authFlowPath("/change-password", returnTo) : returnTo ?? "/dashboard");
  const configured = Boolean(process.env.AUTH_SECRET && process.env.DATABASE_URL);
  return <main className="login-shell v3-login"><Brand/>{(signedOut || changed) && <SignedOut/>}<Panel><h1 className="login-title">ورود به حساب کاربری</h1><p className="muted">برای ادامه به فضای ورزشی خود وارد شوید.</p>
    {!configured && <p className="field-error" role="status">اتصال حساب‌ها هنوز توسط مدیر تنظیم نشده است.</p>}
    {changed && <p role="status">رمز تغییر کرد؛ با رمز جدید وارد شوید.</p>}
    <form action={login}>
      {returnTo && <input type="hidden" name="returnTo" value={returnTo}/> }
      <TextField id="identifier" name="identifier" label="نام کاربری یا ایمیل" dir="ltr" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={254} disabled={!configured}/>
      <PasswordField disabled={!configured}/>
      {error && <p className="field-error" role="alert">{error === "logout" ? "خروج از نشست در سرور تأیید نشد. با مدیر برنامه تماس بگیرید." : error === "unavailable" ? "ورود فعلاً در دسترس نیست." : "ورود انجام نشد. اطلاعات را بررسی کنید یا چند دقیقه دیگر تلاش کنید."}</p>}
      <button className="button primary" type="submit" disabled={!configured}>ورود به حساب</button>
    </form>
  </Panel></main>;
}
