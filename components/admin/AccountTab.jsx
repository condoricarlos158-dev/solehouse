"use client";

import { useCallback, useEffect, useState } from "react";
import { useStore } from "../StoreContext";
import { dateEs } from "@/lib/format";

export default function AccountTab() {
  const { api, toast } = useStore();
  const [info, setInfo] = useState(null);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [nu, setNu] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    try {
      setInfo(await api("/api/admin/account"));
    } catch (e) {
      setErr(e.message);
    }
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const act = async (fn, okMsg, reset) => {
    setErr("");
    try {
      await fn();
      toast(okMsg);
      reset?.();
      load();
    } catch (e) {
      setErr(e.message);
    }
  };

  const changePw = (e) => {
    e.preventDefault();
    act(() => api("/api/admin/account", { method: "PUT", body: JSON.stringify(pw) }), "Contraseña actualizada", () =>
      setPw({ currentPassword: "", newPassword: "" })
    );
  };
  const addAdmin = (e) => {
    e.preventDefault();
    act(() => api("/api/admin/account", { method: "POST", body: JSON.stringify(nu) }), "Administrador creado", () =>
      setNu({ name: "", email: "", password: "" })
    );
  };
  const remove = (email) =>
    confirm(`¿Eliminar al administrador ${email}?`) &&
    act(() => api(`/api/admin/account?email=${encodeURIComponent(email)}`, { method: "DELETE" }), "Administrador eliminado");

  if (!info) return <p className="muted">{err || "Cargando..."}</p>;

  return (
    <>
      <h1 className="page-title">Mi cuenta</h1>
      {err && <div className="form-error" style={{ marginBottom: 16 }}>{err}</div>}

      <div className="admin-cols">
        <div className="panel">
          <h3>Sesión actual</h3>
          <p>Has ingresado como <b>{info.me}</b>{info.isRoot && <span className="tag amber" style={{ marginLeft: 8 }}>Principal</span>}</p>

          {info.isRoot ? (
            <p className="notice">
              La cuenta principal usa <code>ADMIN_EMAIL</code> y <code>ADMIN_PASSWORD</code> (archivo <code>.env.local</code> o variables de Vercel). Para cambiar su contraseña, edita esa variable.
            </p>
          ) : (
            <form className="form" onSubmit={changePw}>
              <label className="field"><span>Contraseña actual</span><input className="input" type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></label>
              <label className="field"><span>Nueva contraseña (mínimo 8)</span><input className="input" type="password" minLength={8} required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></label>
              <button className="btn btn-primary">Cambiar contraseña</button>
            </form>
          )}
        </div>

        <div className="panel">
          <h3>Nuevo administrador</h3>
          <form className="form" onSubmit={addAdmin}>
            <label className="field"><span>Nombre</span><input className="input" value={nu.name} onChange={(e) => setNu({ ...nu, name: e.target.value })} /></label>
            <label className="field"><span>Correo</span><input className="input" type="email" required value={nu.email} onChange={(e) => setNu({ ...nu, email: e.target.value })} /></label>
            <label className="field"><span>Contraseña (mínimo 8)</span><input className="input" type="password" minLength={8} required value={nu.password} onChange={(e) => setNu({ ...nu, password: e.target.value })} /></label>
            <button className="btn btn-primary">Crear administrador</button>
          </form>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <h3>Administradores</h3>
        <div className="alert-row">
          <span><b>{info.root}</b> <small className="muted">· cuenta principal</small></span>
          <span className="tag amber">Principal</span>
        </div>
        {info.admins.map((a) => (
          <div key={a.email} className="alert-row">
            <span><b>{a.name}</b> <small className="muted">· {a.email} · desde {dateEs(a.createdAt)}</small></span>
            {a.email.toLowerCase() !== info.me.toLowerCase() && (
              <button className="btn btn-danger sm" onClick={() => remove(a.email)}>Eliminar</button>
            )}
          </div>
        ))}
        {info.admins.length === 0 && <p className="muted">No hay otros administradores todavía.</p>}
      </div>
    </>
  );
}
