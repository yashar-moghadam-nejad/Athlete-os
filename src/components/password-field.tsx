"use client";
import { useState } from "react";
import { TextField } from "./ui";

export function PasswordField({ disabled }: { disabled?: boolean }) {
  const [visible, setVisible] = useState(false);
  return <div className="password-field">
    <TextField id="password" name="password" label="رمز عبور" type={visible ? "text" : "password"}
      dir="ltr" autoComplete="current-password" required maxLength={128} disabled={disabled}/>
    <button className="button" type="button" aria-controls="password" aria-pressed={visible}
      disabled={disabled} onClick={() => setVisible(!visible)}>نمایش رمز عبور</button>
  </div>;
}
