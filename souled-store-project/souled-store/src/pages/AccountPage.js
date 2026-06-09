// src/pages/AccountPage.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { orderAPI, userAPI } from "../services/api";

export default function AccountPage() {
  const { isLoggedIn, user, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("profile");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [profileMsg, setProfileMsg] = useState("");

  // Redirect to home if not logged in (after auth resolves)
  useEffect(() => {
    if (!authLoading && !isLoggedIn) navigate("/");
  }, [isLoggedIn, authLoading, navigate]);

  // Prefill profile form
  useEffect(() => {
    if (user) setProfileForm({ name: user.name || "", phone: user.phone || "" });
  }, [user]);

  // Fetch orders when tab switches
  useEffect(() => {
    if (tab === "orders" && isLoggedIn) {
      setOrdersLoading(true);
      orderAPI.getAll()
        .then((d) => setOrders(d.data.orders || []))
        .catch(() => {})
        .finally(() => setOrdersLoading(false));
    }
  }, [tab, isLoggedIn]);

  const handleProfileSave = async () => {
    try {
      await userAPI.updateProfile(profileForm);
      setProfileMsg("Profile updated successfully!");
      setTimeout(() => setProfileMsg(""), 3000);
    } catch (err) {
      setProfileMsg(err.message || "Update failed.");
    }
  };

  if (authLoading || !isLoggedIn) return null;

  return (
    <div style={{ minHeight: "70vh", padding: "40px 20px", maxWidth: 860, margin: "0 auto" }}>
      <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 28, marginBottom: 28, letterSpacing: 1 }}>
        MY ACCOUNT
      </h1>

      {/* Tab bar */}
      <div style={{ display: "flex", gap: 0, borderBottom: "2px solid #f0f0f0", marginBottom: 32 }}>
        {["profile", "orders", "addresses"].map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{
            background: "none", border: "none",
            borderBottom: tab === t ? "2px solid #1a1a1a" : "2px solid transparent",
            marginBottom: -2, padding: "10px 22px",
            fontSize: 13, fontWeight: 700, letterSpacing: 1.5,
            color: tab === t ? "#1a1a1a" : "#aaa",
            cursor: "pointer", textTransform: "uppercase",
          }}>
            {t}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {tab === "profile" && (
        <div style={{ maxWidth: 400, display: "flex", flexDirection: "column", gap: 16 }}>
          {profileMsg && (
            <div style={{ background: "#f0faf8", border: "1px solid #b2dfdb", color: "#1a9b8a", padding: "10px 14px", borderRadius: 4, fontSize: 13 }}>
              {profileMsg}
            </div>
          )}
          <FieldRow label="Full Name">
            <input value={profileForm.name} onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))} />
          </FieldRow>
          <FieldRow label="Email">
            <input value={user?.email || ""} disabled style={{ background: "#f5f5f5", color: "#999" }} />
          </FieldRow>
          <FieldRow label="Mobile Number">
            <input value={profileForm.phone} onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))} maxLength={10} placeholder="10-digit mobile" />
          </FieldRow>
          <button onClick={handleProfileSave} style={{ background: "#1a1a1a", color: "#fff", border: "none", borderRadius: 4, padding: "12px", fontWeight: 700, fontSize: 13, letterSpacing: 1.5, cursor: "pointer" }}>
            SAVE CHANGES
          </button>
          <button onClick={logout} style={{ background: "none", border: "1.5px solid #e0e0e0", borderRadius: 4, padding: "11px", fontWeight: 700, fontSize: 13, color: "#c0392b", cursor: "pointer", letterSpacing: 1 }}>
            LOG OUT
          </button>
        </div>
      )}

      {/* Orders tab */}
      {tab === "orders" && (
        <div>
          {ordersLoading ? (
            <p style={{ color: "#aaa", fontSize: 14 }}>Loading orders…</p>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>📦</div>
              <h3 style={{ fontWeight: 700, marginBottom: 8 }}>No orders yet</h3>
              <p style={{ color: "#aaa", fontSize: 14 }}>Your completed orders will appear here</p>
              <button onClick={() => navigate("/")} style={{ marginTop: 20, background: "#1a1a1a", color: "#fff", border: "none", borderRadius: 4, padding: "12px 32px", fontWeight: 700, fontSize: 13, cursor: "pointer", letterSpacing: 1 }}>
                SHOP NOW
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {orders.map((order) => (
                <div key={order.orderId} style={{ border: "1px solid #e8e8e8", borderRadius: 4, padding: "18px 20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>#{order.orderId}</span>
                    <span style={{ background: "#f0faf8", color: "#1a9b8a", fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 20, textTransform: "uppercase", letterSpacing: 1 }}>
                      {order.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: "#666", marginBottom: 8 }}>
                    {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    {" · "}
                    {order.items.length} item{order.items.length > 1 ? "s" : ""}
                    {" · "}
                    ₹{order.pricing.total.toLocaleString()}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {order.items.slice(0, 3).map((item, i) => (
                      <img key={i} src={item.img} alt={item.name} style={{ width: 52, height: 62, objectFit: "cover", borderRadius: 2, border: "1px solid #f0f0f0" }} />
                    ))}
                    {order.items.length > 3 && (
                      <div style={{ width: 52, height: 62, background: "#f5f5f5", borderRadius: 2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#666", fontWeight: 700 }}>
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Addresses tab */}
      {tab === "addresses" && <AddressTab />}
    </div>
  );
}

// ── Inline address tab ────────────────────────────────────────────────────────
function AddressTab() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getAddresses()
      .then((d) => setAddresses(d.data.addresses || []))
      .catch(() => setAddresses(user?.addresses || []))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <p style={{ color: "#aaa", fontSize: 14 }}>Loading addresses…</p>;

  return (
    <div>
      {addresses.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📍</div>
          <h3 style={{ fontWeight: 700, marginBottom: 8 }}>No saved addresses</h3>
          <p style={{ color: "#aaa", fontSize: 14 }}>Addresses you add during checkout will appear here</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
          {addresses.map((addr) => (
            <div key={addr._id} style={{ border: "1px solid #e8e8e8", borderRadius: 4, padding: "16px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, background: "#f0f0f0", padding: "2px 8px", borderRadius: 20 }}>{addr.type}</span>
                {addr.isDefault && <span style={{ fontSize: 11, fontWeight: 700, color: "#1a9b8a" }}>DEFAULT</span>}
              </div>
              <p style={{ fontWeight: 700, fontSize: 14, margin: "0 0 4px" }}>{addr.name}</p>
              <p style={{ fontSize: 13, color: "#555", margin: 0, lineHeight: 1.6 }}>
                {addr.address}{addr.locality ? `, ${addr.locality}` : ""}<br />
                {addr.city}, {addr.state} – {addr.pincode}<br />
                📞 {addr.phone}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FieldRow({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: "#888", textTransform: "uppercase" }}>{label}</label>
      {React.cloneElement(children, {
        style: {
          border: "1.5px solid #e0e0e0", borderRadius: 4, padding: "11px 14px",
          fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box",
          ...(children.props.style || {}),
        },
      })}
    </div>
  );
}
