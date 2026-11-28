"use client";
import { Button, Panel } from "../../components/ui";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <Panel title="خطا در نمایش صفحه"><p role="alert" className="muted">مشکلی پیش آمد. لطفاً دوباره تلاش کنید.</p><div className="hero-action"><Button onClick={reset}>تلاش دوباره</Button></div></Panel>; }
