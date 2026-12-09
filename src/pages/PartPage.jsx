import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import { ErrorBox } from "./Login.jsx";
import { notify } from "../Toast.jsx";
import ConfirmModal from "../ConfirmModal.jsx";

// _links hrefs are absolute; turn them back into an /api-relative path
const relPath = (href) =>
  new URL(href, window.location.origin).pathname.replace(/^\/api/, "");

export default function PartPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [part, setPart] = useState(null);
  const [car, setCar] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let live = true;
    setPart(null);
    setCar(null);
    api(`/parts/${id}`)
      .then(async (p) => {
        if (!live) return;
        setPart(p);
        const href = p._links?.parent?.flat?.href;
        if (href) {
          try {
            const c = await api(relPath(href));
            if (live) setCar(c);
          } catch {
            /* car info is a nice-to-have */
          }
        }
      })
      .catch((e) => live && setError(e));
    return () => {
      live = false;
    };
  }, [id]);

  async function reload() {
    try {
      setPart(await api(`/parts/${id}`));
    } catch (e) {
      setError(e);
    }
  }

  async function toggleSold() {
    try {
      await api(`/parts/${id}`, {
        method: "PATCH",
        body: {
          part_status: part.part_status === "sold" ? "available" : "sold",
        },
      });
      notify(part.part_status === "sold" ? "Part relisted" : "Marked as sold");
      reload();
    } catch (e) {
      setError(e);
    }
  }

  async function remove() {
    setConfirming(false);
    try {
      await api(`/parts/${id}`, { method: "DELETE" });
      notify("Deleted");
      nav("/search");
    } catch (e) {
      setError(e);
    }
  }

  if (error && !part)
    return (
      <>
        <ErrorBox error={error} />
        <Link to="/search">← Back to search</Link>
      </>
    );
  if (!part) return <p className="muted">Loading…</p>;

  const isOwner = user && Number(part.fk_User) === user.id;
  const canModify =
    user && (user.role === "admin" || (user.role === "seller" && isOwner));

  return (
    <>
      <Link to="/search" className="muted">
        ← Back to search
      </Link>
      {confirming && (
        <ConfirmModal
          text="Delete this part?"
          onConfirm={remove}
          onClose={() => setConfirming(false)}
        />
      )}
      <div className="detail">
        <div className="detail-main">
          {editing ? (
            <PartEditForm
              part={part}
              onClose={() => setEditing(false)}
              onSaved={() => {
                setEditing(false);
                reload();
              }}
            />
          ) : (
            <>
              <span className={`tag ${part.part_status}`}>
                {part.part_status}
              </span>
              <h1>{part.name}</h1>
              <p className="muted">
                OE code <strong>{part.OE_code}</strong>
              </p>
              <p>
                {part.description || (
                  <span className="muted">No description provided.</span>
                )}
              </p>
              {part.added_at && (
                <p className="muted">
                  Listed {new Date(part.added_at).toLocaleDateString()}
                </p>
              )}
            </>
          )}
        </div>
        <aside className="detail-side">
          <div className="price big">€{Number(part.price).toFixed(2)}</div>
          {car && (
            <div className="fitbox">
              <strong>Fits</strong>
              <div>{car.modification_name}</div>
              <div className="muted">
                {car.car_year} · {car.fuel} · {car.transmission} ·{" "}
                {car.power_kw} kW · {car.displacement_cc} cc
              </div>
            </div>
          )}
          {canModify && (
            <div className="row">
              <button className="ghost" onClick={toggleSold}>
                {part.part_status === "sold" ? "Relist" : "Mark sold"}
              </button>
              <button className="ghost" onClick={() => setEditing(true)}>
                Edit
              </button>
              <button className="danger" onClick={() => setConfirming(true)}>
                Delete listing
              </button>
            </div>
          )}
          <ErrorBox error={error} />
        </aside>
      </div>
    </>
  );
  function PartEditForm({ part, onClose, onSaved }) {
    const [values, setValues] = useState({
      name: part.name ?? "",
      OE_code: part.OE_code ?? "",
      price: part.price ?? "",
      part_status: part.part_status ?? "available",
      description: part.description ?? "",
    });
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);

    const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

    async function submit(e) {
      e.preventDefault();
      setBusy(true);
      setError(null);
      const body = {
        name: values.name,
        OE_code: values.OE_code,
        price: Number(values.price),
        part_status: values.part_status,
      };
      if (values.description !== "") body.description = values.description;
      try {
        await api(`/parts/${part.id_Part}`, { method: "PUT", body });
        onSaved();
      } catch (err) {
        setError(err);
      } finally {
        setBusy(false);
      }
    }

    return (
      <form className="edit-form" onSubmit={submit}>
        <h2>Edit part</h2>
        <label>
          Name
          <input value={values.name} onChange={set("name")} required />
        </label>
        <label>
          OE code
          <input value={values.OE_code} onChange={set("OE_code")} required />
        </label>
        <label>
          Price (€)
          <input
            type="number"
            step="0.01"
            value={values.price}
            onChange={set("price")}
            required
          />
        </label>
        <label>
          Status
          <select value={values.part_status} onChange={set("part_status")}>
            <option value="available">available</option>
            <option value="sold">sold</option>
          </select>
        </label>
        <label>
          Description
          <textarea
            rows={4}
            value={values.description}
            onChange={set("description")}
          />
        </label>
        <ErrorBox error={error} />
        <div className="row">
          <button disabled={busy}>Save</button>
          <button type="button" className="link" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    );
  }
}
