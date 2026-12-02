import Link from "next/link";
import { ArrowRight, Camera, BellRing, Fingerprint, ShieldCheck } from "lucide-react";

const solutions = [
  { icon: Camera, title: "Vidéosurveillance", description: "Caméras IP, kits DVR/NVR et accessoires pour protéger vos espaces." },
  { icon: BellRing, title: "Alarmes & sécurité", description: "Systèmes d’alarme et détection pour vos locaux." },
  { icon: Fingerprint, title: "Pointage & accès", description: "Solutions de pointage et contrôle d’accès." }
];

export default function Home() {
  return <main>
    <header className="header"><Link className="brand" href="/"><span className="brand-mark">GT</span> GT SMART <b>SOLUTIONS</b></Link><nav><a href="#solutions">Solutions</a><a href="#produits">Produits</a><a href="#contact">Contact</a></nav><Link className="button dark" href="/admin">Espace admin <ArrowRight size={16}/></Link></header>
    <section className="hero"><div><div className="eyebrow">VOTRE PARTENAIRE DE CONFIANCE</div><h1>La sécurité intelligente, <em>en toute confiance.</em></h1><p>Des solutions professionnelles de vidéosurveillance, d’alarme et de pointage pour protéger et optimiser votre activité.</p><div className="actions"><a className="button primary" href="#solutions">Découvrir nos solutions <ArrowRight size={16}/></a><a href="#contact">Parler à un conseiller</a></div><div className="trust"><ShieldCheck size={18}/> Votre Smart Trusted Care Partner</div></div><div className="hero-visual"><div className="visual-card"><Camera size={90}/><strong>GT SMART SECURITY</strong><span>PROTECTION • CONTRÔLE • SÉRÉNITÉ</span></div><div className="float-tag">● SURVEILLANCE 24/7</div></div></section>
    <section className="stats"><div><b>24/7</b><span>Protection continue</span></div><div><b>3</b><span>Domaines d’expertise</span></div><div><b>100%</b><span>Solutions adaptées</span></div></section>
    <section className="section" id="solutions"><div className="eyebrow">NOS EXPERTISES</div><h2>Des solutions pour <em>chaque besoin.</em></h2><div className="cards">{solutions.map(({icon:Icon,title,description})=><article className="card" key={title}><div className="icon"><Icon size={26}/></div><h3>{title}</h3><p>{description}</p><a href="#contact">En savoir plus <ArrowRight size={15}/></a></article>)}</div></section>
    <section className="section products" id="produits"><div className="eyebrow">CATALOGUE</div><h2>Nos produits</h2><p>Notre catalogue sera bientôt disponible. Contactez-nous pour connaître les références et tarifs.</p><div className="cards"><article className="card"><Camera/><h3>Caméras de surveillance</h3><p>Solutions intérieures et extérieures.</p></article><article className="card"><BellRing/><h3>Systèmes d’alarme</h3><p>Protection et détection.</p></article><article className="card"><Fingerprint/><h3>Pointage</h3><p>Gestion des accès et présence.</p></article></div></section>
    <section className="contact" id="contact"><div><div className="eyebrow">PARLONS DE VOTRE PROJET</div><h2>Prêt à renforcer votre sécurité ?</h2><p>Contactez notre équipe pour un conseil ou un devis personnalisé.</p></div><a className="button light" href="mailto:contact@gtsmartsolutions.tn">Nous contacter <ArrowRight size={16}/></a></section>
    <footer><span className="brand"><span className="brand-mark">GT</span> GT SMART <b>SOLUTIONS</b></span><span>Your Smart Trusted Care Partner</span><small>© {new Date().getFullYear()} GT Smart Solutions</small></footer>
  </main>;
}