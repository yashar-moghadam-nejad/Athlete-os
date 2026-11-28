import { ActionLink, Panel } from "../../components/ui";
export default function LoginPage() {
  return <main className="login-shell"><Panel><p className="brand">ATHLETE<span>OS</span></p><h1 className="login-title">ورود به حساب کاربری</h1><p className="muted">احراز هویت هنوز راه‌اندازی نشده است. این نسخه فقط برای بررسی طراحی است و رمز عبور دریافت نمی‌کند.</p><div className="hero-action"><ActionLink href="/dashboard">بازگشت به داشبورد آزمایشی</ActionLink></div></Panel></main>;
}
