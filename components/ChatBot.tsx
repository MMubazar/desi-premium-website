"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, Plus, Sparkles } from "lucide-react";
import { useCart } from "@/lib/oasis/providers";
import { FALLBACK_PIZZAS, type Pizza } from "@/lib/oasis/catalog";
import { presetItem } from "@/lib/oasis/helpers";

type Product = Pizza & { price: number; desc: string; kind: "pizza" };
const PRODUCTS: Product[] = FALLBACK_PIZZAS.map((p) => ({ ...p, price: p.basePrice, desc: p.description, kind: "pizza" }));
const KITCHEN = {
  short: "VOC Nagar",
  address: "92/206, VOC Nagar, Attur, Salem – 636102",
  phone: "+91 8667468455",
  email: "orders@oasispizza.com",
  hours: "Mon–Sun: 11:00 AM – 11:30 PM",
};
const PROMO_CODE = "OASIS20";
const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_FEE = 40;
const COMBO_COUNT = 4;
const OFFER_COUNT = 3;
const inr = (n: number) => "₹" + (Math.round(n * 100) / 100).toLocaleString("en-IN");
const img = (url: string, w: number) => url.replace(/w=\d+/, `w=${w}`);

type Reply = {
  text: string;
  products?: Product[];
  link?: { href: string; label: string };
};
type Msg = { id: number; from: "bot" | "user"; reply: Reply };

const QUICK = ["Recommend a pizza", "Something spicy 🌶", "Combos & offers", "Timings & location", "Delivery charges", "Track my order"];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9₹ ]/g, " ");
const has = (q: string, words: string[]) => words.some((w) => q.includes(w));

function findProducts(q: string): Product[] {
  return PRODUCTS.filter((p) => {
    const name = norm(p.name);
    const words = name.split(" ").filter((w) => w.length > 3);
    return q.includes(name) || words.filter((w) => q.includes(w)).length >= Math.min(2, words.length);
  });
}

function answer(raw: string, ctx: { cartCount: number; cartTotal: number }): Reply & { add?: Product } {
  const q = norm(raw);
  const pizzas = PRODUCTS;
  const found = findProducts(q);

  if (has(q, ["add ", "order ", "chahiye", "dedo", "de do", "lena"]) && found.length) {
    return { text: `Done! I've added ${found[0].name} (${inr(found[0].price)}) to your order. 🍕`, add: found[0], link: { href: "/checkout", label: "Go to checkout" } };
  }
  if (found.length && has(q, ["price", "cost", "kitna", "kitne", "how much", "rate"])) {
    return { text: found.map((p) => `${p.name} is ${inr(p.price)}.`).join(" "), products: found.slice(0, 3) };
  }
  if (found.length) {
    const p = found[0];
    return { text: `${p.name} — ${inr(p.price)}. ${p.desc}`, products: found.slice(0, 3) };
  }
  if (has(q, ["hi", "hello", "hey", "salam", "assalam", "namaste", "hola"]) && q.trim().split(" ").length <= 3) {
    return { text: "Hey there! 👋 I'm the Oasis assistant. Ask me about the menu, prices, combos, delivery or your order." };
  }
  if (has(q, ["spicy", "hot", "teekha", "tikha", "chilli", "chili", "peri"])) {
    return { text: "Turn up the heat 🔥 — these are our spiciest pies:", products: pizzas.filter((p) => p.tags.some((t) => /spic/i.test(t))).slice(0, 3) };
  }
  if (has(q, ["cheese", "cheesy", "formaggi", "burrata"])) {
    return { text: "Cheese lovers, this way 🧀", products: pizzas.filter((p) => /chees|mozz|cheddar/i.test(p.description)).slice(0, 3) };
  }
  if (has(q, ["side", "drink", "dessert", "sweet", "tiramisu", "lemonade", "dip", "garlic"])) {
    return { text: "Our sides reel has truffle garlic knots, wood-fired focaccia, Sicilian blood lemonade, espresso tiramisu and dips — find them on the home page.", link: { href: "/#sides", label: "See sides" } };
  }
  if (has(q, ["combo", "offer", "deal", "discount", "save", "weekend"])) {
    return {
      text: `We have ${COMBO_COUNT} combos and ${OFFER_COUNT} weekend offers — like the Royal Burgundy Feast Box at ₹899 (save ₹386). New here? Use code ${PROMO_CODE} for 20% off.`,
      link: { href: "/#combos", label: "See all combos" },
    };
  }
  if (has(q, ["promo", "coupon", "code", "oasis20"])) {
    return { text: `Use code ${PROMO_CODE} at checkout for 20% off your order. 🎉`, link: { href: "/checkout", label: "Apply at checkout" } };
  }
  if (has(q, ["time", "timing", "open", "close", "hours", "kab", "band"])) {
    return { text: `We're open ${KITCHEN.hours}. Fresh dough stretching starts at 10:00 AM.` };
  }
  if (has(q, ["where", "location", "address", "kahan", "kidhar", "located", "map"])) {
    return { text: `Find us at ${KITCHEN.address}. Call ${KITCHEN.phone} if you need directions.` };
  }
  if (has(q, ["contact", "phone", "call", "number", "email"])) {
    return { text: `Call ${KITCHEN.phone} or email ${KITCHEN.email}.` };
  }
  if (has(q, ["deliver", "delivery", "shipping", "fee", "charge", "takeaway", "pickup"])) {
    return { text: `Delivery is FREE on orders above ${inr(FREE_DELIVERY_THRESHOLD)}; below that it's ${inr(DELIVERY_FEE)}. Takeaway from ${KITCHEN.short} is always free. Pies bake in 90 seconds at 878°F!` };
  }
  if (has(q, ["track", "status", "where is my", "my order", "orders"])) {
    return { text: "You can follow every order live — from hand-stretching to your doorstep.", link: { href: "/orders", label: "Open My Orders" } };
  }
  if (has(q, ["cart", "basket", "total", "bill"])) {
    return ctx.cartCount
      ? { text: `You have ${ctx.cartCount} item(s) in your cart, total ${inr(ctx.cartTotal)} incl. GST.`, link: { href: "/checkout", label: "Checkout now" } }
      : { text: "Your cart is empty right now. Want a recommendation?" };
  }
  if (has(q, ["custom", "build", "own pizza", "make my", "create"])) {
    return { text: "Build your own pie in 4 steps — base, sauce, cheese and veggies — then fire it at 878°F!", link: { href: "/builder", label: "Open the builder" } };
  }
  if (has(q, ["veg", "vegetarian", "non veg", "chicken", "meat", "egg", "jain"])) {
    return { text: "Oasis is a 100% pure-veg kitchen 🌱 — no meat, ever." };
  }
  if (has(q, ["pay", "payment", "upi", "card", "cash", "razorpay"])) {
    return { text: "We accept UPI, cards and netbanking via Razorpay. Every total is verified on our server before you pay." };
  }
  if (has(q, ["recommend", "suggest", "best", "popular", "menu", "pizza", "hungry", "kya", "batao"])) {
    return { text: "Our chef's favourites right now:", products: [pizzas[0], pizzas[1], pizzas[2]], link: { href: "/menu", label: "View full menu" } };
  }
  if (has(q, ["thank", "shukriya", "thanks", "ok", "great"])) {
    return { text: "Anytime! Enjoy your pie. 🍕" };
  }
  return {
    text: "Hmm, I'm not sure about that one. I can help with the menu, prices, combos, delivery, timings or tracking your order. You can also call us at " + KITCHEN.phone + ".",
  };
}

export default function ChatBot() {
  const { addItem, itemCount, grandTotal, openCartDrawer } = useCart();
  const addProduct = (id: string) => {
    const p = FALLBACK_PIZZAS.find((x) => x._id === id);
    if (p) addItem(presetItem(p), false);
  };
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [unread, setUnread] = useState(true);
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 0, from: "bot", reply: { text: "Hi! 👋 I'm the Oasis assistant. What are you craving today?" } },
  ]);
  const idRef = useRef(1);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const cartCount = itemCount;

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  useEffect(() => {
    if (open) { setUnread(false); setTimeout(() => inputRef.current?.focus(), 250); }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || typing) return;
    setInput("");
    setMsgs((m) => [...m, { id: idRef.current++, from: "user", reply: { text: t } }]);
    setTyping(true);
    setTimeout(() => {
      const r = answer(t, { cartCount, cartTotal: grandTotal });
      if (r.add) addProduct(r.add._id);
      setMsgs((m) => [...m, { id: idRef.current++, from: "bot", reply: r }]);
      setTyping(false);
    }, 550 + Math.random() * 400);
  };

  return (
    <>
      <div className={`chat-panel ${open ? "open" : ""}`} data-lenis-prevent role="dialog" aria-label="Oasis chat assistant" aria-hidden={!open}>
        <div className="chat-head">
          <div className="chat-avatar">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/oasis-logo.svg" alt="" width={24} height={24} /></div>
          <div className="chat-title">
            <strong>Oasis Assistant</strong>
            <small><span className="dot-green" /> Online · replies instantly</small>
          </div>
          <button className="icon-btn light" onClick={() => setOpen(false)} aria-label="Close chat"><X size={16} /></button>
        </div>

        <div className="chat-body" ref={bodyRef}>
          {msgs.map((m) => (
            <div key={m.id} className={`chat-row ${m.from}`}>
              <div className="chat-bubble">{m.reply.text}</div>
              {m.reply.products && (
                <div className="chat-products">
                  {m.reply.products.map((p) => (
                    <div key={p._id} className="chat-prod">
                      <img src={img(p.imageUrl, 160)} alt="" />
                      <div>
                        <strong>{p.name}</strong>
                        <small>{inr(p.price)}</small>
                      </div>
                      <button
                        className="add-circle"
                        aria-label={`Add ${p.name}`}
                        onClick={() => {
                          addProduct(p._id);
                          setMsgs((x) => [...x, { id: idRef.current++, from: "bot", reply: { text: `Added ${p.name} to your order ✅` } }]);
                        }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {m.reply.link && (
                <Link className="chat-link" href={m.reply.link.href} onClick={() => setOpen(false)}>
                  {m.reply.link.label} →
                </Link>
              )}
            </div>
          ))}
          {typing && (
            <div className="chat-row bot">
              <div className="chat-bubble chat-typing"><span /><span /><span /></div>
            </div>
          )}
        </div>

        <div className="chat-quick">
          {QUICK.map((q) => (
            <button key={q} onClick={() => send(q)}>{q}</button>
          ))}
        </div>

        <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about menu, prices, delivery…" aria-label="Message" />
          <button type="submit" aria-label="Send" disabled={!input.trim()}><Send size={15} /></button>
        </form>
        {cartCount > 0 && (
          <button className="chat-cart" onClick={() => { setOpen(false); openCartDrawer(); }}>
            <Sparkles size={12} /> {cartCount} in cart · {inr(grandTotal)} — view order
          </button>
        )}
      </div>

      <button className={`chat-fab ${open ? "open" : ""}`} onClick={() => setOpen((o) => !o)} aria-label={open ? "Close chat" : "Open chat"}>
        {open ? <X size={22} /> : <MessageCircle size={24} />}
        {!open && unread && <span className="chat-badge">1</span>}
      </button>
    </>
  );
}
