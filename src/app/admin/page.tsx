"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";
import {
  AlertTriangle, Boxes, ClipboardList, Truck, Users, LayoutDashboard,
  LogOut, Plus, Search, RefreshCw, PackagePlus, Trash2, Pencil, X,
  ShieldCheck, TrendingDown, CheckCircle2
} from "lucide-react";

type Product = {
  id: number; name: string; reference: string | null; category_id: number | null;
  supplier_id: number | null; purchase_price: number; selling_price: number;
  quantity: number; min_stock: number; created_at: string;
};
type Supplier = { id: number; name: string; phone: string | null; email: string | null; address: string | null };
type Category = { id: number; name: string };
type Order = { id: number; customer_id: number | null; total: number; status: string; created_at: string };
type Customer = { id: number; name: string; phone: string | null; email: string | null };
type Tab = "overview" | "products" | "stock" | "orders" | "suppliers" | "customers";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createBrowserClient(supabaseUrl, supabaseKey);

const money = (value: number) => new Intl.NumberFormat("fr-TN", { style: "currency", currency: "TND", maximumFractionDigits: 3 }).format(Number(value || 0));
const date = (value: string) => new Date(value).toLocaleDateString("fr-TN");

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<Tab>("overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [showProductForm, setShowProductForm] = useState(false);
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({ name: "", reference: "", category_id: "", supplier_id: "", purchase_price: "0", selling_price: "0", quantity: "0", min_stock: "5" });
  const [supplierForm, setSupplierForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [stockTarget, setStockTarget] = useState<Product | null>(null);
  const [stockDelta, setStockDelta] = useState("1");
  const [stockNote, setStockNote] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    const [p, s, c, o, u] = await Promise.all([
      supabase.from("products").select("*").order("name"),
      supabase.from("suppliers").select("*").order("name"),
      supabase.from("categories").select("*").order("name"),
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(10),
      supabase.from("customers").select("*").order("name").limit(100)
    ]);
    const failed = [p, s, c, o, u].find((result) => result.error);
    if (failed?.error) setError(failed.error.message);
    setProducts((p.data || []) as Product[]);
    setSuppliers((s.data || []) as Supplier[]);
    setCategories((c.data || []) as Category[]);
    setOrders((o.data || []) as Order[]);
    setCustomers((u.data || []) as Customer[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setChecking(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session) void loadData(); }, [session, loadData]);

  const lowStock = useMemo(() => products.filter((p) => p.quantity <= p.min_stock), [products]);
  const filteredProducts = useMemo(() => products.filter((p) => (p.name + " " + (p.reference || "")).toLowerCase().includes(search.toLowerCase())), [products, search]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const { error: authError } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
    if (authError) setError(authError.message);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setProducts([]); setSuppliers([]); setOrders([]); setCustomers([]);
  }

  function openNewProduct() {
    setEditingProduct(null);
    setProductForm({ name: "", reference: "", category_id: "", supplier_id: "", purchase_price: "0", selling_price: "0", quantity: "0", min_stock: "5" });
    setShowProductForm(true);
  }

  function openEditProduct(product: Product) {
    setEditingProduct(product);
    setProductForm({
      name: product.name, reference: product.reference || "", category_id: product.category_id ? String(product.category_id) : "",
      supplier_id: product.supplier_id ? String(product.supplier_id) : "", purchase_price: String(product.purchase_price),
      selling_price: String(product.selling_price), quantity: String(product.quantity), min_stock: String(product.min_stock)
    });
    setShowProductForm(true);
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice("");
    const payload = {
      name: productForm.name.trim(), reference: productForm.reference.trim() || null,
      category_id: productForm.category_id ? Number(productForm.category_id) : null,
      supplier_id: productForm.supplier_id ? Number(productForm.supplier_id) : null,
      purchase_price: Number(productForm.purchase_price), selling_price: Number(productForm.selling_price),
      quantity: Number(productForm.quantity), min_stock: Number(productForm.min_stock)
    };
    const result = editingProduct
      ? await supabase.from("products").update(payload).eq("id", editingProduct.id)
      : await supabase.from("products").insert(payload);
    if (result.error) { setError(result.error.message); return; }
    setShowProductForm(false); setNotice(editingProduct ? "Produit modifié." : "Produit ajouté."); await loadData();
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm("Supprimer le produit « " + product.name + " » ?")) return;
    const { error: deleteError } = await supabase.from("products").delete().eq("id", product.id);
    if (deleteError) setError(deleteError.message); else { setNotice("Produit supprimé."); await loadData(); }
  }

  async function saveSupplier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice("");
    const { error: saveError } = await supabase.from("suppliers").insert({
      name: supplierForm.name.trim(), phone: supplierForm.phone.trim() || null,
      email: supplierForm.email.trim() || null, address: supplierForm.address.trim() || null
    });
    if (saveError) setError(saveError.message);
    else { setShowSupplierForm(false); setSupplierForm({ name: "", phone: "", email: "", address: "" }); setNotice("Fournisseur ajouté."); await loadData(); }
  }

  async function deleteSupplier(supplier: Supplier) {
    if (!window.confirm("Supprimer le fournisseur « " + supplier.name + " » ?")) return;
    const { error: deleteError } = await supabase.from("suppliers").delete().eq("id", supplier.id);
    if (deleteError) setError(deleteError.message); else { setNotice("Fournisseur supprimé."); await loadData(); }
  }

  async function adjustStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!stockTarget) return;
    const delta = Number(stockDelta);
    const nextQuantity = stockTarget.quantity + delta;
    if (!Number.isInteger(delta) || delta === 0 || nextQuantity < 0) { setError("Quantité invalide : le stock final doit être positif ou nul."); return; }
    const { error: updateError } = await supabase.from("products").update({ quantity: nextQuantity }).eq("id", stockTarget.id);
    if (updateError) { setError(updateError.message); return; }
    const { error: movementError } = await supabase.from("stock_movements").insert({
      product_id: stockTarget.id, movement_type: delta > 0 ? "entrée" : "sortie", quantity: Math.abs(delta), note: stockNote.trim() || null
    });
    if (movementError) setNotice("Stock mis à jour. Attention : le mouvement n’a pas été enregistré (" + movementError.message + ").");
    else setNotice("Stock mis à jour.");
    setStockTarget(null); setStockDelta("1"); setStockNote(""); await loadData();
  }

  if (checking) return <main className="login-screen"><div className="login-card">Chargement de l’espace sécurisé…</div></main>;

  if (!session) return <main className="login-screen">
    <form className="login-card" onSubmit={signIn}>
      <div className="login-logo"><ShieldCheck size={25}/></div>
      <div className="eyebrow">GT SMART SOLUTIONS</div>
      <h1>Connexion administrateur</h1>
      <p>Connectez-vous avec le compte administrateur créé dans Supabase.</p>
      <label>Adresse e-mail<input name="email" type="email" autoComplete="username" required placeholder="admin@entreprise.tn"/></label>
      <label>Mot de passe<input name="password" type="password" autoComplete="current-password" required placeholder="Votre mot de passe"/></label>
      {error && <p className="form-error">{error}</p>}
      <button className="admin-btn primary-btn" type="submit">Se connecter</button>
      <Link href="/" className="back-link">← Retour au site</Link>
    </form>
  </main>;

  const nav: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Vue d’ensemble", icon: LayoutDashboard },
    { id: "products", label: "Produits", icon: Boxes },
    { id: "stock", label: "Gestion du stock", icon: PackagePlus },
    { id: "orders", label: "Commandes", icon: ClipboardList },
    { id: "suppliers", label: "Fournisseurs", icon: Truck },
    { id: "customers", label: "Clients", icon: Users }
  ];

  return <main className="admin-shell">
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/"><span>GT</span><b>GT SMART<br/>SOLUTIONS</b></Link>
      <div className="sidebar-caption">ESPACE DE GESTION</div>
      <nav>{nav.map(({ id, label, icon: Icon }) => <button key={id} className={tab === id ? "nav-item active" : "nav-item"} onClick={() => { setTab(id); setSearch(""); }}><Icon size={17}/>{label}{id === "stock" && lowStock.length > 0 && <i>{lowStock.length}</i>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="signed-user"><span className="user-dot"/><div><b>Administrateur</b><small>{session.user.email}</small></div></div><button className="logout-btn" onClick={signOut}><LogOut size={16}/> Déconnexion</button><Link href="/" className="site-link">← Voir le site</Link></div>
    </aside>
    <section className="admin-content">
      <header className="admin-topbar"><div><span className="eyebrow">GESTION COMMERCIALE</span><h1>{nav.find((n) => n.id === tab)?.label}</h1></div><button className="icon-btn" onClick={() => void loadData()} title="Actualiser"><RefreshCw size={17}/></button></header>
      {error && <div className="message error-message"><AlertTriangle size={17}/>{error}<button onClick={() => setError("")}><X size={15}/></button></div>}
      {notice && <div className="message success-message"><CheckCircle2 size={17}/>{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}
      {loading && <div className="loading-line">Mise à jour des données…</div>}

      {tab === "overview" && <>
        <div className="welcome-panel"><div><span>TABLEAU DE BORD</span><h2>Bienvenue dans votre espace de gestion.</h2><p>Suivez vos produits, vos commandes et vos niveaux de stock en un seul endroit.</p></div><div className="welcome-icon"><ShieldCheck size={45}/></div></div>
        <div className="stats-grid">
          <article className="stat-card"><span>Produits enregistrés</span><Boxes/><strong>{products.length}</strong><small>Références dans le catalogue</small></article>
          <article className="stat-card"><span>Commandes récentes</span><ClipboardList/><strong>{orders.length}</strong><small>Dernières commandes chargées</small></article>
          <article className="stat-card"><span>Fournisseurs</span><Truck/><strong>{suppliers.length}</strong><small>Partenaires enregistrés</small></article>
          <article className="stat-card"><span>Clients</span><Users/><strong>{customers.length}</strong><small>Fiches clients chargées</small></article>
        </div>
        <div className="section-heading"><div><h2>Surveillance du stock</h2><p>Produits au seuil minimum ou en rupture.</p></div><button className="text-btn" onClick={() => setTab("stock")}>Voir le stock →</button></div>
        {lowStock.length ? <div className="data-card"><div className="table-wrap"><table><thead><tr><th>Produit</th><th>Référence</th><th>Stock actuel</th><th>Seuil minimum</th><th>État</th></tr></thead><tbody>{lowStock.slice(0, 6).map((p) => <tr key={p.id}><td><b>{p.name}</b></td><td>{p.reference || "—"}</td><td><b className="danger-number">{p.quantity}</b></td><td>{p.min_stock}</td><td><span className="status-pill warning">{p.quantity === 0 ? "Rupture" : "Stock faible"}</span></td></tr>)}</tbody></table></div></div> : <div className="empty-state"><CheckCircle2/><b>Aucune alerte de stock</b><span>Tous les produits sont au-dessus de leur seuil minimum.</span></div>}
        <div className="section-heading"><div><h2>Dernières commandes</h2><p>Les dix commandes les plus récentes.</p></div><button className="text-btn" onClick={() => setTab("orders")}>Toutes les commandes →</button></div>
        <OrdersTable orders={orders}/>
      </>}

      {tab === "products" && <><div className="toolbar"><div className="search-box"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un produit…"/></div><button className="admin-btn primary-btn" onClick={openNewProduct}><Plus size={16}/> Ajouter un produit</button></div><ProductsTable products={filteredProducts} suppliers={suppliers} onEdit={openEditProduct} onDelete={deleteProduct} onStock={(p) => { setStockTarget(p); setTab("stock"); }}/></>}

      {tab === "stock" && <><div className="stock-summary"><div><TrendingDown/><b>{lowStock.length}</b><span>Produit(s) à réapprovisionner</span></div><div><Boxes/><b>{products.reduce((sum, p) => sum + p.quantity, 0)}</b><span>Unités en stock au total</span></div></div><div className="section-heading"><div><h2>État des stocks</h2><p>Ajoutez une entrée ou enregistrez une sortie.</p></div></div><ProductsTable products={filteredProducts} suppliers={suppliers} onEdit={openEditProduct} onDelete={deleteProduct} onStock={setStockTarget}/></>}

      {tab === "orders" && <><div className="section-heading"><div><h2>Historique des commandes</h2><p>Commandes enregistrées dans la base de données.</p></div></div><OrdersTable orders={orders}/></>}
      {tab === "suppliers" && <><div className="toolbar"><div><h2>Répertoire fournisseurs</h2><p>Gérez les coordonnées de vos fournisseurs.</p></div><button className="admin-btn primary-btn" onClick={() => setShowSupplierForm(true)}><Plus size={16}/> Ajouter un fournisseur</button></div><div className="data-card"><div className="table-wrap"><table><thead><tr><th>Nom</th><th>Téléphone</th><th>E-mail</th><th>Adresse</th><th></th></tr></thead><tbody>{suppliers.map((s) => <tr key={s.id}><td><b>{s.name}</b></td><td>{s.phone || "—"}</td><td>{s.email || "—"}</td><td>{s.address || "—"}</td><td><button className="row-icon danger-action" title="Supprimer" onClick={() => void deleteSupplier(s)}><Trash2 size={15}/></button></td></tr>)}</tbody></table>{!suppliers.length && <Empty label="Aucun fournisseur enregistré."/>}</div></div></>}
      {tab === "customers" && <><div className="section-heading"><div><h2>Fichier clients</h2><p>Coordonnées des clients enregistrés.</p></div></div><div className="data-card"><div className="table-wrap"><table><thead><tr><th>Nom</th><th>Téléphone</th><th>E-mail</th></tr></thead><tbody>{customers.map((c) => <tr key={c.id}><td><b>{c.name}</b></td><td>{c.phone || "—"}</td><td>{c.email || "—"}</td></tr>)}</tbody></table>{!customers.length && <Empty label="Aucun client enregistré."/>}</div></div></>}
    </section>

    {showProductForm && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowProductForm(false); }}><form className="admin-modal" onSubmit={saveProduct}><div className="modal-heading"><div><span className="eyebrow">CATALOGUE</span><h2>{editingProduct ? "Modifier le produit" : "Nouveau produit"}</h2></div><button type="button" className="icon-btn" onClick={() => setShowProductForm(false)}><X/></button></div><div className="form-grid"><label className="full">Nom du produit<input required value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})}/></label><label>Référence / SKU<input value={productForm.reference} onChange={(e) => setProductForm({...productForm, reference: e.target.value})}/></label><label>Catégorie<select value={productForm.category_id} onChange={(e) => setProductForm({...productForm, category_id: e.target.value})}><option value="">Sans catégorie</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Fournisseur<select value={productForm.supplier_id} onChange={(e) => setProductForm({...productForm, supplier_id: e.target.value})}><option value="">Aucun fournisseur</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>Prix d’achat (DT)<input type="number" min="0" step="0.001" value={productForm.purchase_price} onChange={(e) => setProductForm({...productForm, purchase_price: e.target.value})}/></label><label>Prix de vente (DT)<input type="number" min="0" step="0.001" value={productForm.selling_price} onChange={(e) => setProductForm({...productForm, selling_price: e.target.value})}/></label><label>Quantité en stock<input type="number" min="0" step="1" value={productForm.quantity} onChange={(e) => setProductForm({...productForm, quantity: e.target.value})}/></label><label>Seuil d’alerte<input type="number" min="0" step="1" value={productForm.min_stock} onChange={(e) => setProductForm({...productForm, min_stock: e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="admin-btn secondary-btn" onClick={() => setShowProductForm(false)}>Annuler</button><button className="admin-btn primary-btn" type="submit">Enregistrer</button></div></form></div>}
    {showSupplierForm && <div className="modal-backdrop"><form className="admin-modal compact-modal" onSubmit={saveSupplier}><div className="modal-heading"><div><span className="eyebrow">PARTENAIRES</span><h2>Nouveau fournisseur</h2></div><button type="button" className="icon-btn" onClick={() => setShowSupplierForm(false)}><X/></button></div><div className="form-grid"><label className="full">Nom du fournisseur<input required value={supplierForm.name} onChange={(e) => setSupplierForm({...supplierForm, name: e.target.value})}/></label><label>Téléphone<input value={supplierForm.phone} onChange={(e) => setSupplierForm({...supplierForm, phone: e.target.value})}/></label><label>E-mail<input type="email" value={supplierForm.email} onChange={(e) => setSupplierForm({...supplierForm, email: e.target.value})}/></label><label className="full">Adresse<input value={supplierForm.address} onChange={(e) => setSupplierForm({...supplierForm, address: e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="admin-btn secondary-btn" onClick={() => setShowSupplierForm(false)}>Annuler</button><button className="admin-btn primary-btn" type="submit">Enregistrer</button></div></form></div>}
    {stockTarget && <div className="modal-backdrop"><form className="admin-modal compact-modal" onSubmit={adjustStock}><div className="modal-heading"><div><span className="eyebrow">MOUVEMENT DE STOCK</span><h2>{stockTarget.name}</h2><p>Stock actuel : <b>{stockTarget.quantity}</b></p></div><button type="button" className="icon-btn" onClick={() => setStockTarget(null)}><X/></button></div><label>Quantité à ajouter / retirer<input type="number" step="1" required value={stockDelta} onChange={(e) => setStockDelta(e.target.value)} /><small>Utilisez un nombre positif pour une entrée et un nombre négatif pour une sortie.</small></label><label>Note (facultatif)<input value={stockNote} onChange={(e) => setStockNote(e.target.value)} placeholder="Ex. Réapprovisionnement fournisseur"/></label><div className="modal-actions"><button type="button" className="admin-btn secondary-btn" onClick={() => setStockTarget(null)}>Annuler</button><button className="admin-btn primary-btn" type="submit">Valider le mouvement</button></div></form></div>}
  </main>;
}

function Empty({ label }: { label: string }) { return <div className="table-empty">{label}</div>; }

function ProductsTable({ products, suppliers, onEdit, onDelete, onStock }: {
  products: Product[]; suppliers: Supplier[]; onEdit: (p: Product) => void; onDelete: (p: Product) => void; onStock: (p: Product) => void;
}) {
  return <div className="data-card"><div className="table-wrap"><table><thead><tr><th>Produit</th><th>Référence</th><th>Fournisseur</th><th>Prix de vente</th><th>Stock</th><th>État</th><th>Actions</th></tr></thead><tbody>{products.map((p) => <tr key={p.id}><td><b>{p.name}</b></td><td>{p.reference || "—"}</td><td>{suppliers.find((s) => s.id === p.supplier_id)?.name || "—"}</td><td>{money(p.selling_price)}</td><td><b>{p.quantity}</b> <small>/ seuil {p.min_stock}</small></td><td><span className={p.quantity === 0 ? "status-pill danger" : p.quantity <= p.min_stock ? "status-pill warning" : "status-pill good"}>{p.quantity === 0 ? "Rupture" : p.quantity <= p.min_stock ? "Stock faible" : "Disponible"}</span></td><td><div className="row-actions"><button className="row-icon" title="Mouvement de stock" onClick={() => onStock(p)}><PackagePlus size={15}/></button><button className="row-icon" title="Modifier" onClick={() => onEdit(p)}><Pencil size={15}/></button><button className="row-icon danger-action" title="Supprimer" onClick={() => onDelete(p)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table>{!products.length && <Empty label="Aucun produit trouvé. Ajoutez votre premier produit."/>}</div></div>;
}

function OrdersTable({ orders }: { orders: Order[] }) {
  const labels: Record<string, string> = { pending: "En attente", confirmed: "Confirmée", processing: "En préparation", shipped: "Expédiée", delivered: "Livrée", cancelled: "Annulée" };
  return <div className="data-card"><div className="table-wrap"><table><thead><tr><th>N° commande</th><th>Date</th><th>Client ID</th><th>Montant</th><th>Statut</th></tr></thead><tbody>{orders.map((o) => <tr key={o.id}><td><b>#{o.id}</b></td><td>{date(o.created_at)}</td><td>{o.customer_id ?? "—"}</td><td>{money(o.total)}</td><td><span className="status-pill neutral">{labels[o.status] || o.status}</span></td></tr>)}</tbody></table>{!orders.length && <Empty label="Aucune commande enregistrée pour le moment."/>}</div></div>;
}
