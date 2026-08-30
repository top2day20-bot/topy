import {db} from "../firebase.js";
import {collection,onSnapshot,query,orderBy} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

let all=[],active="الكل";
const list=document.getElementById("list"),cats=document.getElementById("cats"),search=document.getElementById("search");

function money(n){return new Intl.NumberFormat("ar-EG",{style:"currency",currency:"EGP",maximumFractionDigits:0}).format(Number(n)||0)}
function esc(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function renderCats(){const cs=[...new Set(all.map(p=>p.category).filter(Boolean))];cats.innerHTML=["الكل",...cs].map(c=>`<button class="cat ${c===active?"active":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
function render(){
 const term=search.value.trim().toLowerCase();
 const arr=all.filter(p=>(active==="الكل"||p.category===active)&&((p.name||"").toLowerCase().includes(term)||(p.category||"").toLowerCase().includes(term)));
 list.innerHTML=arr.map(p=>{const available=Number(p.quantity)>0;return `<article class="card"><div class="pic">${p.imageUrl?`<img src="${esc(p.imageUrl)}" alt="${esc(p.name)}">`:`<span class="placeholder">📦</span>`}</div><div class="body"><h3>${esc(p.name)}</h3><div class="catname">${esc(p.category||"عام")}</div><div class="price">${money(p.price)}</div><div class="stock ${available?"ok":"out"}">${available?`متوفر (${p.quantity})`:"غير متوفر"}</div>${available?`<a class="order" href="https://wa.me/?text=${encodeURIComponent("مرحبًا، أريد الاستفسار عن "+(p.name||"منتج")+" بسعر "+money(p.price))}" target="_blank">اطلب / استفسر على واتساب</a>`:`<span class="order disabled">غير متوفر حاليًا</span>`}</div></article>`}).join("")||`<div class="empty">مش لاقيين المنتج ده 😔</div>`;
}
cats.onclick=e=>{const b=e.target.closest("[data-cat]");if(b){active=b.dataset.cat;renderCats();render()}}
search.oninput=render;
onSnapshot(query(collection(db,"products"),orderBy("createdAt","desc")),snap=>{all=snap.docs.map(d=>({id:d.id,...d.data()}));renderCats();render()},err=>{console.error(err);list.innerHTML='<div class="empty">تأكد من تفعيل Firestore وقواعد القراءة.</div>'});
