"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bike, Clock, Store, X } from "lucide-react";
import { Mode, useStore } from "@/lib/store";
import { KITCHEN } from "@/lib/data";
import { LogoMark } from "./Logo";

export default function FulfillmentModal() {
  const { fulfillmentOpen, setFulfillmentOpen, mode, address, confirmFulfillment, toast } = useStore();
  const [m, setM] = useState<Mode>(mode);
  const [form, setForm] = useState({ street: "", city: "", postal: "", phone: "" });
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (fulfillmentOpen) {
      setM(mode);
      setForm({ street: address.street, city: address.city, postal: address.postal, phone: address.phone });
      setErr(null);
    }
  }, [fulfillmentOpen, mode, address]);

  if (!fulfillmentOpen) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (m === "delivery") {
      if (!form.street.trim() || !form.city.trim()) return setErr("Please enter your street address and city.");
      if (!/^\d{6}$/.test(form.postal.trim())) return setErr("Please enter a valid 6-digit PIN code.");
      if (!/^\+?\d[\d\s]{9,13}$/.test(form.phone.trim())) return setErr("Please enter a valid contact phone number.");
      confirmFulfillment("delivery", form);
      toast("Delivery address confirmed — we'll fire your pies at 878°F");
    } else {
      confirmFulfillment("takeaway");
      toast("Takeaway selected · Pickup from Attur Kitchen");
    }
  };

  return (
    <div className="modal-wrap" role="dialog" aria-label="Order Fulfillment">
      <div className="backdrop" onClick={() => setFulfillmentOpen(false)} />
      <form className="modal modal-ful" onSubmit={submit}>
        <div className="modal-head">
          <LogoMark size={34} />
          <div>
            <h3>Order Fulfillment</h3>
            <p>Select how you would like to receive your wood-fired pizza</p>
          </div>
          <button type="button" className="icon-btn light" onClick={() => setFulfillmentOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <div className="seg seg-light">
            <button type="button" className={m === "delivery" ? "on" : ""} onClick={() => setM("delivery")}>
              <Bike size={14} /> Delivery
            </button>
            <button type="button" className={m === "takeaway" ? "on" : ""} onClick={() => setM("takeaway")}>
              <Store size={14} /> Takeaway / Pickup
            </button>
          </div>

          {m === "delivery" ? (
            <div className="ful-fields">
              <div className="note-gold">
                <Clock size={16} /> Directly prepared and dispatched to your address. Free delivery on orders over ₹500.
              </div>
              <label className="lbl">Street Address & Apt / Flat</label>
              <input className="inp" placeholder="e.g. 92/206, VOC Nagar, Attur" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} />
              <div className="grid2">
                <div>
                  <label className="lbl">City</label>
                  <input className="inp" placeholder="Attur, Salem" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div>
                  <label className="lbl">Postal Code (PIN)</label>
                  <input className="inp" placeholder="636102" inputMode="numeric" maxLength={6} value={form.postal} onChange={(e) => setForm({ ...form, postal: e.target.value.replace(/\D/g, "") })} />
                </div>
              </div>
              <label className="lbl">Contact Phone</label>
              <input className="inp" placeholder="8867488455" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          ) : (
            <div className="ful-fields">
              <label className="lbl">Select kitchen for pickup:</label>
              <label className="kitchen-card on">
                <div>
                  <strong>
                    {KITCHEN.name} <span className="chip-gold">{KITCHEN.short}</span>
                  </strong>
                  <small>{KITCHEN.address}</small>
                  <small>Ready in ~18 min · {KITCHEN.hours}</small>
                </div>
                <span className="radio on" />
              </label>
            </div>
          )}
          {err && <p className="form-err">{err}</p>}
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost-light" onClick={() => setFulfillmentOpen(false)}>
            Cancel
          </button>
          <button type="submit" className="btn btn-red">
            {m === "delivery" ? "Confirm Delivery Address" : "Confirm Fulfillment"} <ArrowRight size={14} />
          </button>
        </div>
      </form>
    </div>
  );
}
