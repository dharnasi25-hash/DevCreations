import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const cfg = window.DEVCREATIONS_CONFIG || {};
const $ = (id) => document.getElementById(id);
const gallery = $("galleryGrid");
const message = $("adminMessage");
$("year").textContent = new Date().getFullYear();

let supabase = null, currentUser = null, products = [], activeCategory = "all";
const configured = cfg.supabaseUrl && cfg.supabasePublishableKey && !cfg.supabasePublishableKey.includes("PASTE_");
if (configured) supabase = createClient(cfg.supabaseUrl, cfg.supabasePublishableKey);

function say(text, error=false){ message.textContent=text; message.classList.toggle("error",error); }
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function orderUrl(p){
  const phone=(cfg.whatsappNumber||"").replace(/\D/g,"");
  if(!phone) return "";
  const text=encodeURIComponent(`Hello DevCreations, I am interested in "${p.title}". Please share the order details.`);
  return `https://wa.me/${phone}?text=${text}`;
}
function render(){
  const q=$("searchBox").value.trim().toLowerCase();
  const shown=products.filter(p=>(activeCategory==="all"||p.category===activeCategory)&&(`${p.title} ${p.description||""} ${p.category||""}`).toLowerCase().includes(q));
  gallery.innerHTML=shown.map(p=>`<article class="design-card">
    ${p.image_url?`<img loading="lazy" src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.title)}">`:""}
    <div class="design-info"><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.description||"")}</p>
    <div class="design-bottom"><span>${p.price!==null&&p.price!==""?`₹${Number(p.price).toLocaleString("en-IN")}`:"Enquire for price"}</span>
    ${orderUrl(p)?`<a class="order-link" target="_blank" rel="noopener" href="${orderUrl(p)}">Order on WhatsApp ↗</a>`:`<span class="order-link">Contact details soon</span>`}</div></div></article>`).join("");
  $("emptyState").classList.toggle("hidden",shown.length>0);
  const cats=[...new Set(products.map(p=>p.category).filter(Boolean))].sort();
  $("categoryFilters").innerHTML=[{name:"All",value:"all"},...cats.map(c=>({name:c,value:c}))].map(c=>`<button class="filter ${activeCategory===c.value?"active":""}" data-category="${escapeHtml(c.value)}">${escapeHtml(c.name)}</button>`).join("");
  $("categoryFilters").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.category;render();}));
}
async function loadProducts(){
  if(!supabase){gallery.innerHTML='<p class="loading">Website setup is almost ready. Admin needs to add the Supabase publishable key in config.js.</p>';return;}
  const {data,error}=await supabase.from("products").select("*").eq("published",true).order("created_at",{ascending:false});
  if(error){gallery.innerHTML='<p class="loading">Could not load designs. Please try again later.</p>';console.error(error);return;}
  products=data||[];render();
}
$("searchBox").addEventListener("input",render);
$("adminOpen").addEventListener("click",()=>{$("adminModal").classList.remove("hidden");say("");});
$("adminClose").addEventListener("click",closeModal);
$("adminModal").addEventListener("click",e=>{if(e.target===$("adminModal"))closeModal();});
function closeModal(){$("adminModal").classList.add("hidden");}
function showDashboard(user){
  currentUser=user;$("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");
  $("signedInAs").textContent=user.email||"Signed in";refreshAdminProducts();
}
function showLogin(){currentUser=null;$("dashboard").classList.add("hidden");$("loginPanel").classList.remove("hidden");}
$("loginBtn").addEventListener("click",async()=>{
  if(!supabase){say("Please add the Supabase publishable key in config.js first.",true);return;}
  const email=$("loginEmail").value.trim(),password=$("loginPassword").value;
  if(email.toLowerCase()!==(cfg.adminEmail||"").toLowerCase()){say("This email is not the configured admin email.",true);return;}
  $("loginBtn").disabled=true;say("Signing in…");
  const {data,error}=await supabase.auth.signInWithPassword({email,password});
  $("loginBtn").disabled=false;
  if(error){say(error.message,true);return;}
  if((data.user.email||"").toLowerCase()!==(cfg.adminEmail||"").toLowerCase()){await supabase.auth.signOut();say("This account is not authorized.",true);return;}
  showDashboard(data.user);say("Signed in successfully.");
});
$("logoutBtn").addEventListener("click",async()=>{await supabase.auth.signOut();showLogin();say("Signed out.");});
$("productForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!currentUser)return;
  const id=$("productId").value,title=$("productTitle").value.trim(),category=$("productCategory").value.trim()||null;
  const price=$("productPrice").value===""?null:Number($("productPrice").value);
  const description=$("productDescription").value.trim(),published=$("productPublished").checked,file=$("productImage").files[0];
  if(!title){say("Please enter a design title.",true);return;}
  $("saveBtn").disabled=true;say("Saving design…");
  try{
    let image_url=null;
    const old=products.find(p=>p.id===id);
    if(file){
      if(file.size>8*1024*1024)throw new Error("Please choose an image smaller than 8 MB.");
      if(!["image/png","image/jpeg","image/webp"].includes(file.type))throw new Error("Only PNG, JPG and WebP images are allowed.");
      const ext=file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"")||"png";
      const path=`${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const {error:upErr}=await supabase.storage.from("designs").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});
      if(upErr)throw upErr;
      image_url=supabase.storage.from("designs").getPublicUrl(path).data.publicUrl;
    }else if(old){image_url=old.image_url;}
    else throw new Error("Please select an image for this design.");
    const record={title,category,price,description,image_url,published};
    const result=id?await supabase.from("products").update(record).eq("id",id):await supabase.from("products").insert(record);
    if(result.error)throw result.error;
    say(id?"Design updated successfully.":"Design published successfully.");
    resetForm();await loadProducts();await refreshAdminProducts();
  }catch(err){say(err.message||"Something went wrong while saving.",true);}
  finally{$("saveBtn").disabled=false;}
});
function resetForm(){$("productForm").reset();$("productId").value="";$("productPublished").checked=true;$("formHeading").textContent="Add a design";$("saveBtn").textContent="Save design";$("cancelEdit").classList.add("hidden");}
$("cancelEdit").addEventListener("click",resetForm);
async function refreshAdminProducts(){
  if(!currentUser)return;
  const {data,error}=await supabase.from("products").select("*").order("created_at",{ascending:false});
  if(error){$("adminProducts").textContent=error.message;return;}
  const rows=data||[];
  $("adminProducts").innerHTML=rows.length?rows.map(p=>`<div class="admin-row">
    <img src="${escapeHtml(p.image_url||"")}" alt=""><div class="grow"><strong>${escapeHtml(p.title)}</strong><small>${p.published?"Published":"Hidden"} · ${escapeHtml(p.category||"Uncategorised")}</small></div>
    <button data-edit="${p.id}">Edit</button><button data-delete="${p.id}">Delete</button></div>`).join(""):"<p class='muted'>No designs added yet.</p>";
  $("adminProducts").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editProduct(rows.find(p=>p.id===b.dataset.edit))));
  $("adminProducts").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deleteProduct(rows.find(p=>p.id===b.dataset.delete))));
}
function editProduct(p){if(!p)return;$("productId").value=p.id;$("productTitle").value=p.title;$("productCategory").value=p.category||"";$("productPrice").value=p.price??"";$("productDescription").value=p.description||"";$("productPublished").checked=!!p.published;$("formHeading").textContent="Edit design";$("saveBtn").textContent="Update design";$("cancelEdit").classList.remove("hidden");say("Choose a new image only if you want to replace the current one.");$("productForm").scrollIntoView({behavior:"smooth"});}
async function deleteProduct(p){
  if(!p||!confirm(`Delete "${p.title}" from the store?`))return;
  const {error}=await supabase.from("products").delete().eq("id",p.id);
  if(error){say(error.message,true);return;}
  say("Design deleted.");await loadProducts();await refreshAdminProducts();
}
if(supabase){
  const {data:{session}}=await supabase.auth.getSession();
  if(session&&(session.user.email||"").toLowerCase()===(cfg.adminEmail||"").toLowerCase())showDashboard(session.user);
  else if(session)await supabase.auth.signOut();
  supabase.auth.onAuthStateChange((_event,session)=>{
    if(session&&(session.user.email||"").toLowerCase()===(cfg.adminEmail||"").toLowerCase())showDashboard(session.user);
    else showLogin();
  });
}
loadProducts();
