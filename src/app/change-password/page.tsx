import { Panel, TextField } from "../../components/ui";
import { changePassword } from "./actions";
import { logout } from "../logout/actions";
import { authFlowPath, safeShareReturnTo } from "../../lib/activity-sharing";
import { redirect } from "next/navigation";
import { getActiveUser } from "../../lib/session";

export const dynamic = "force-dynamic";
export default async function ChangePasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; returnTo?: string | string[] }> }) {
  const { error, returnTo: requested } = await searchParams;
  const returnTo = safeShareReturnTo(requested);
  const user = await getActiveUser();
  if (!user) redirect(authFlowPath("/login", returnTo));
  return <main className="login-shell"><Panel title="تغییر رمز عبور">
    {user.mustChangePassword && <p className="muted">برای ادامه، رمز موقت خود را تغییر دهید.</p>}
    <form action={changePassword}>
      {returnTo && <input type="hidden" name="returnTo" value={returnTo}/> }
      <TextField id="current" name="current" label="رمز فعلی" type="password" autoComplete="current-password" required maxLength={128}/>
      <TextField id="password" name="password" label="رمز جدید (حداقل ۱۲ کاراکتر)" type="password" autoComplete="new-password" required minLength={12} maxLength={128}/>
      <TextField id="confirm" name="confirm" label="تکرار رمز جدید" type="password" autoComplete="new-password" required minLength={12} maxLength={128}/>
      {error && <p role="alert" className="field-error">{error === "limited" ? "تعداد تلاش‌ها زیاد است. چند دقیقه دیگر تلاش کنید." : "رمز فعلی یا رمز جدید معتبر نیست."}</p>}
      <button className="button primary" type="submit">ذخیره رمز</button>
    </form><form action={logout} className="hero-action"><button type="submit" className="button">خروج</button></form>
  </Panel></main>;
}
