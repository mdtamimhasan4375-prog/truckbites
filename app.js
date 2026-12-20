/* TruckBites — street-food truck collective. All data lives in the browser. */
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const money=n=>"$"+n.toFixed(2);
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};

/* ---------- Trucks ---------- */
/* stops: one per weekday, index 0=Sunday … 6=Saturday: [place, area, openHour, closeHour] */
const TRUCKS=[
{id:"smoke-signal",name:"Smoke Signal",cuisine:"BBQ & Grill",tag:"Slow-smoked brisket, ribs and burnt ends off the offset smoker.",rating:4.9,reviews:2140,price:"$$",diet:["Gluten-free options"],dist:0.8,wait:14,img:"images/236887.jpg",color:"#d93a22",phone:"+15550142210",x:300,y:150,
 stops:[["Riverside Market","Riverside",11,21],["Depot Square","Old Depot",11,21],["Harbour Steps","Harbourfront",11,22],["Depot Square","Old Depot",11,21],["University Gate","Campus North",11,22],["Night Market Row","Market District",12,23],["Riverside Market","Riverside",11,22]]},
{id:"casa-rodante",name:"Casa Rodante",cuisine:"Mexican",tag:"Hand-pressed tacos, burritos the size of your forearm, agua fresca.",rating:4.8,reviews:1875,price:"$",diet:["Vegetarian","Vegan","Gluten-free options"],dist:1.2,wait:9,img:"images/2092507.jpg",color:"#0f766e",phone:"+15550142211",x:520,y:230,
 stops:[["Riverside Market","Riverside",10,20],["Central Library Forecourt","Civic Centre",10,20],["Central Library Forecourt","Civic Centre",10,20],["Stadium East Gate","Stadium Quarter",10,21],["Central Library Forecourt","Civic Centre",10,20],["Night Market Row","Market District",11,23],["Riverside Market","Riverside",10,21]]},
{id:"bun-runner",name:"Bun Runner",cuisine:"Burgers",tag:"Smashed patties, secret sauce, fries dusted in smoked paprika.",rating:4.7,reviews:3260,price:"$",diet:["Vegetarian"],dist:0.4,wait:7,img:"images/2983101.jpg",color:"#f2b705",phone:"+15550142212",x:430,y:110,
 stops:[["Depot Square","Old Depot",11,22],["Depot Square","Old Depot",11,22],["Office Park Plaza","Business District",11,20],["Depot Square","Old Depot",11,22],["Office Park Plaza","Business District",11,21],["Night Market Row","Market District",12,23],["Depot Square","Old Depot",11,23]]},
{id:"noodle-cartel",name:"Noodle Cartel",cuisine:"Ramen & Noodles",tag:"18-hour tonkotsu, hand-pulled noodles, chilli crisp on everything.",rating:4.9,reviews:1544,price:"$$",diet:["Vegetarian"],dist:2.1,wait:18,img:"images/884600.jpg",color:"#7c3aed",phone:"+15550142213",x:640,y:140,
 stops:[["Harbour Steps","Harbourfront",12,23],["University Gate","Campus North",12,22],["University Gate","Campus North",12,22],["Harbour Steps","Harbourfront",12,23],["University Gate","Campus North",12,23],["Night Market Row","Market District",12,23],["Harbour Steps","Harbourfront",12,23]]},
{id:"forno-volante",name:"Forno Volante",cuisine:"Pizza",tag:"Wood-fired Neapolitan pies in 90 seconds, blistered and leopard-spotted.",rating:4.8,reviews:1988,price:"$$",diet:["Vegetarian","Vegan"],dist:1.6,wait:12,img:"images/2619970.jpg",color:"#b45309",phone:"+15550142214",x:210,y:270,
 stops:[["Riverside Market","Riverside",12,22],["Botanical Gardens Gate","Garden District",12,21],["Depot Square","Old Depot",12,22],["Botanical Gardens Gate","Garden District",12,21],["Depot Square","Old Depot",12,22],["Night Market Row","Market District",12,23],["Riverside Market","Riverside",12,22]]},
{id:"samosa-society",name:"Samosa Society",cuisine:"Indian Street Food",tag:"Crisp samosas, chaat with tamarind rain, masala chai in clay cups.",rating:4.8,reviews:1231,price:"$",diet:["Vegetarian","Vegan","Halal"],dist:1.9,wait:6,img:"images/2474658.jpg",color:"#db2777",phone:"+15550142215",x:730,y:300,
 stops:[["Stadium East Gate","Stadium Quarter",11,21],["Central Library Forecourt","Civic Centre",11,20],["Stadium East Gate","Stadium Quarter",11,21],["Central Library Forecourt","Civic Centre",11,20],["University Gate","Campus North",11,21],["Night Market Row","Market District",11,23],["Stadium East Gate","Stadium Quarter",11,22]]},
{id:"green-mile",name:"Green Mile",cuisine:"Bowls & Salads",tag:"Grain bowls, chopped salads and cold-pressed juices, zero fryer in sight.",rating:4.6,reviews:964,price:"$$",diet:["Vegetarian","Vegan","Gluten-free options"],dist:0.6,wait:5,img:"images/1640777.jpg",color:"#16a34a",phone:"+15550142216",x:360,y:330,
 stops:[["Botanical Gardens Gate","Garden District",8,16],["Office Park Plaza","Business District",7,15],["Office Park Plaza","Business District",7,15],["Office Park Plaza","Business District",7,15],["Office Park Plaza","Business District",7,16],["Riverside Market","Riverside",8,17],["Botanical Gardens Gate","Garden District",8,16]]},
{id:"midnight-deli",name:"Midnight Deli",cuisine:"Sandwiches",tag:"Stacked deli sandwiches and melts, serving the late crowd till late.",rating:4.7,reviews:1412,price:"$",diet:["Vegetarian","Halal"],dist:2.8,wait:8,img:"images/1647163.jpg",color:"#2563eb",phone:"+15550142217",x:590,y:390,
 stops:[["Harbour Steps","Harbourfront",17,23],["Depot Square","Old Depot",17,23],["Depot Square","Old Depot",17,23],["University Gate","Campus North",17,23],["University Gate","Campus North",17,23],["Night Market Row","Market District",17,23],["Harbour Steps","Harbourfront",17,23]]}
];
const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
function fmtHour(h){const ap=h>=12?"PM":"AM";const hh=h%12||12;return hh+" "+ap}
function truckStatus(t,now){
  now=now||new Date();const day=now.getDay();const s=t.stops[day];
  const open=new Date(now);open.setHours(s[2],0,0,0);
  const close=new Date(now);close.setHours(s[3],0,0,0);
  if(now>=open&&now<close)return{state:"open",stop:s,until:close,label:"Open now · till "+fmtHour(s[3])};
  if(now<open)return{state:"later",stop:s,until:open,label:"Opens "+fmtHour(s[2])+" today"};
  const nd=(day+1)%7,ns=t.stops[nd];const no=new Date(now);no.setDate(no.getDate()+1);no.setHours(ns[2],0,0,0);
  return{state:"closed",stop:ns,until:no,label:"Back tomorrow "+fmtHour(ns[2])+" · "+ns[0]};
}
function countdown(until){let m=Math.max(0,Math.round((until-new Date())/60000));if(m<60)return m+" min";const h=Math.floor(m/60);return h+"h "+(m%60)+"m"}
const truckById=id=>TRUCKS.find(t=>t.id===id);

/* ---------- Menu ---------- */
const MENU=[
{id:"brisket-plate",name:"12-Hour Brisket Plate",cat:"Mains",cuisine:"BBQ & Grill",truck:"smoke-signal",price:16.5,img:"images/236887.jpg",desc:"Oak-smoked brisket sliced thick, pickles, slaw and a warm roll. Bark you can hear.",diet:["Gluten-free options"],spicy:1,kcal:840,allergens:"Mustard",rating:4.9,orders:3120},
{id:"baja-tacos",name:"Baja Fish Tacos (3)",cat:"Mains",cuisine:"Mexican",truck:"casa-rodante",price:12.0,img:"images/2092507.jpg",desc:"Beer-battered cod, chipotle crema, cabbage crunch, lime. The queue favourite.",diet:[],spicy:2,kcal:620,allergens:"Fish, gluten, egg",rating:4.8,orders:2890},
{id:"smash-burger",name:"Double Smash Burger",cat:"Mains",cuisine:"Burgers",truck:"bun-runner",price:11.5,img:"images/1639557.jpg",desc:"Two smashed patties, American cheese, pickles, secret sauce, potato bun.",diet:[],spicy:0,kcal:780,allergens:"Gluten, milk, egg, sesame",rating:4.8,orders:4210},
{id:"tonkotsu",name:"Tonkotsu Ramen",cat:"Mains",cuisine:"Ramen & Noodles",truck:"noodle-cartel",price:15.0,img:"images/884600.jpg",desc:"18-hour pork broth, chashu, ajitama egg, spring onion, black garlic oil.",diet:[],spicy:1,kcal:690,allergens:"Gluten, egg, soy, sesame",rating:4.9,orders:1980},
{id:"margherita",name:"Margherita Classica",cat:"Mains",cuisine:"Pizza",truck:"forno-volante",price:13.0,img:"images/2619970.jpg",desc:"San Marzano tomato, fior di latte, basil, cold-pressed olive oil. 90 seconds in the fire.",diet:["Vegetarian"],spicy:0,kcal:720,allergens:"Gluten, milk",rating:4.8,orders:2340},
{id:"samosa-chaat",name:"Samosa Chaat",cat:"Mains",cuisine:"Indian Street Food",truck:"samosa-society",price:9.5,img:"images/2474658.jpg",desc:"Crushed samosas under chickpea curry, tamarind, mint, yoghurt and sev.",diet:["Vegetarian"],spicy:3,kcal:540,allergens:"Gluten, milk",rating:4.8,orders:1670},
{id:"harvest-bowl",name:"Harvest Grain Bowl",cat:"Mains",cuisine:"Bowls & Salads",truck:"green-mile",price:12.5,img:"images/1640777.jpg",desc:"Quinoa, roast squash, edamame, pickled onion, tahini-green goddess dressing.",diet:["Vegan","Gluten-free options"],spicy:0,kcal:480,allergens:"Sesame, soy",rating:4.6,orders:1120},
{id:"pastrami-stack",name:"Midnight Pastrami Stack",cat:"Mains",cuisine:"Sandwiches",truck:"midnight-deli",price:14.0,img:"images/1647163.jpg",desc:"Peppered pastrami piled high, Swiss, sauerkraut, Russian dressing, rye.",diet:["Halal"],spicy:1,kcal:860,allergens:"Gluten, milk, egg, mustard",rating:4.7,orders:1540},
{id:"chicken-burrito",name:"Chipotle Chicken Burrito",cat:"Mains",cuisine:"Mexican",truck:"casa-rodante",price:12.5,img:"images/461198.jpg",desc:"Chipotle chicken, cilantro rice, black beans, guacamole, pico de gallo.",diet:["Gluten-free options"],spicy:2,kcal:810,allergens:"Milk",rating:4.7,orders:2650},
{id:"mushroom-melt",name:"Mushroom Swiss Melt",cat:"Mains",cuisine:"Burgers",truck:"bun-runner",price:10.5,img:"images/2983101.jpg",desc:"Portobello and beef patty, swiss, caramelised onion, truffle mayo. Vegetarian swap available.",diet:["Vegetarian"],spicy:0,kcal:660,allergens:"Gluten, milk, egg",rating:4.6,orders:980},
{id:"paprika-fries",name:"Smoked Paprika Fries",cat:"Sides",cuisine:"Burgers",truck:"bun-runner",price:5.5,img:"images/1583884.jpg",desc:"Hand-cut, twice-cooked, smoked paprika salt, aioli on the side.",diet:["Vegetarian","Vegan"],spicy:1,kcal:420,allergens:"Egg (aioli)",rating:4.7,orders:3980},
{id:"sweet-potato-fries",name:"Sweet Potato Fries",cat:"Sides",cuisine:"Bowls & Salads",truck:"green-mile",price:6.0,img:"images/1893556.jpg",desc:"Crisp-edged sweet potato, chipotle-lime dip, coriander salt.",diet:["Vegan","Gluten-free options"],spicy:1,kcal:360,allergens:"None",rating:4.6,orders:1340},
{id:"burnt-ends",name:"Burnt Ends Cup",cat:"Sides",cuisine:"BBQ & Grill",truck:"smoke-signal",price:9.0,img:"images/236887.jpg",desc:"Caramelised brisket cubes glazed in house BBQ sauce. Limited per service.",diet:["Gluten-free options"],spicy:1,kcal:510,allergens:"Mustard, soy",rating:4.9,orders:1760,soldOut:true},
{id:"samosa-pair",name:"Samosa Pair + Chutneys",cat:"Sides",cuisine:"Indian Street Food",truck:"samosa-society",price:6.5,img:"images/2474658.jpg",desc:"Two potato-pea samosas, tamarind and mint chutneys, still crackling.",diet:["Vegetarian","Vegan","Halal"],spicy:2,kcal:380,allergens:"Gluten",rating:4.8,orders:2210},
{id:"garlic-knots",name:"Wood-Fired Garlic Knots",cat:"Sides",cuisine:"Pizza",truck:"forno-volante",price:7.0,img:"images/2619970.jpg",desc:"Blistered dough knots, garlic butter, parmesan snow, marinara dip.",diet:["Vegetarian"],spicy:0,kcal:450,allergens:"Gluten, milk",rating:4.7,orders:1490},
{id:"gyoza",name:"Pork & Chive Gyoza (6)",cat:"Sides",cuisine:"Ramen & Noodles",truck:"noodle-cartel",price:8.5,img:"images/884600.jpg",desc:"Pan-seared bottoms, juicy tops, black vinegar and chilli crisp dip.",diet:[],spicy:2,kcal:390,allergens:"Gluten, soy, sesame",rating:4.8,orders:1870},
{id:"citrus-spritz",name:"Blood Orange Spritz",cat:"Drinks",cuisine:"Pizza",truck:"forno-volante",price:5.0,img:"images/338713.jpg",desc:"Blood orange, rosemary, sparkling water over crushed ice. Zero proof, all flavour.",diet:["Vegan","Gluten-free options"],spicy:0,kcal:110,allergens:"None",rating:4.6,orders:860},
{id:"agua-fresca",name:"Hibiscus Agua Fresca",cat:"Drinks",cuisine:"Mexican",truck:"casa-rodante",price:4.5,img:"images/338713.jpg",desc:"Hibiscus and lime, lightly sweetened, poured over ice by the pint.",diet:["Vegan","Gluten-free options"],spicy:0,kcal:90,allergens:"None",rating:4.7,orders:1430},
{id:"masala-chai",name:"Masala Chai, Clay Cup",cat:"Drinks",cuisine:"Indian Street Food",truck:"samosa-society",price:4.0,img:"images/338713.jpg",desc:"Assam tea simmered with ginger, cardamom and cloves. Keep the cup.",diet:["Vegetarian","Halal"],spicy:1,kcal:130,allergens:"Milk",rating:4.8,orders:1190},
{id:"green-juice",name:"Cold-Pressed Green Juice",cat:"Drinks",cuisine:"Bowls & Salads",truck:"green-mile",price:7.0,img:"images/1640777.jpg",desc:"Kale, apple, cucumber, ginger and lemon, pressed every morning.",diet:["Vegan","Gluten-free options"],spicy:0,kcal:140,allergens:"None",rating:4.5,orders:640},
{id:"fudge-brownie",name:"Salted Fudge Brownie",cat:"Desserts",cuisine:"Burgers",truck:"bun-runner",price:5.0,img:"images/3026804.jpg",desc:"Dark chocolate, flaky salt, raspberries when the market has them.",diet:["Vegetarian"],spicy:0,kcal:410,allergens:"Gluten, milk, egg",rating:4.8,orders:1720},
{id:"churros",name:"Churros + Chocolate",cat:"Desserts",cuisine:"Mexican",truck:"casa-rodante",price:6.5,img:"images/3026804.jpg",desc:"Cinnamon sugar churros with thick drinking chocolate for dunking.",diet:["Vegetarian"],spicy:0,kcal:470,allergens:"Gluten, milk",rating:4.9,orders:2080,soldOut:true},
{id:"berry-cup",name:"Berry & Yoghurt Cup",cat:"Desserts",cuisine:"Bowls & Salads",truck:"green-mile",price:6.0,img:"images/1640777.jpg",desc:"Greek yoghurt, macerated berries, honey, toasted seeds.",diet:["Vegetarian","Gluten-free options"],spicy:0,kcal:260,allergens:"Milk, sesame",rating:4.6,orders:720},
{id:"tiramisu-cup",name:"Espresso Tiramisu Cup",cat:"Desserts",cuisine:"Pizza",truck:"forno-volante",price:7.5,img:"images/3026804.jpg",desc:"Espresso-soaked savoiardi, mascarpone cloud, cocoa dust. Made at dawn.",diet:["Vegetarian"],spicy:0,kcal:440,allergens:"Gluten, milk, egg",rating:4.8,orders:930}
];
const itemById=id=>MENU.find(m=>m.id===id);
const EXTRAS={
 Mains:[["Extra protein",3.5],["Loaded fries upgrade",2.5],["Extra sauce pot",0.75],["Pickle & slaw side",1.5],["Cheese slice",1.25]],
 Sides:[["Extra dip",0.75],["Cheese sauce",1.5],["Chilli crisp spoon",0.5]],
 Drinks:[["Large size",1.5],["Extra ice & citrus",0.5]],
 Desserts:[["Warm it up",0],["Extra berries",1.25],["Ice-cream scoop",2.0]]};
const PROMOS={FIRSTBITE:{off:.20,label:"20% off your first order"},TRUCK10:{off:.10,label:"10% off"},CREW15:{off:.15,label:"15% crew discount"}};
const REVIEWS=[["Maya R.","The queue moved fast and the food was worth every minute. Order ahead next time, trust me."],["Daniel K.","Picked up exactly on time, still piping hot. The app countdown was spot on."],["Priya S.","Generous portions, proper spice, friendly crew. Our Friday ritual now."],["Tom W.","Tracked the truck on the map, walked straight to it. Flawless."]];

/* ---------- State ---------- */
let cart=store.get("tb_cart",[]);           /* {key,id,extras:[names],spice,qty,unit} */
let favs=store.get("tb_favs",[]);
const saveCart=()=>{store.set("tb_cart",cart);renderCartCount()};
const cartCount=()=>cart.reduce((a,c)=>a+c.qty,0);
const cartSubtotal=()=>cart.reduce((a,c)=>a+c.unit*c.qty,0);
function toast(msg){let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),2600)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function spicyIcons(n){return n?"🌶".repeat(n):""}
function dietBadges(d){return d.map(x=>`<span class="badge cream">${esc(x)}</span>`).join(" ")}

/* ---------- Chrome: header, footer, cart drawer, mobile bar ---------- */
function session(){return store.get("tb_session",null)}
function users(){return store.get("tb_users",[])}
function currentUser(){const s=session();return s?users().find(u=>u.email===s.email):null}
function buildChrome(){
  document.documentElement.dataset.theme=store.get("tb_theme","light");
  const page=document.body.dataset.page||"";
  const u=currentUser();
  const links=[["trucks.html","Find a Truck","trucks"],["menu.html","Menu","menu"],["schedule.html","Schedule","schedule"],["catering.html","Catering","catering"],["about.html","About","about"],["contact.html","Contact","contact"]];
  const head=document.createElement("header");head.className="site";
  head.innerHTML=`<div class="nav">
    <a class="logo" href="index.html">Truck<b>Bites</b><span>.</span></a>
    <button class="icon-btn burger" id="burger" aria-label="Menu">☰</button>
    <nav id="mainNav">${links.map(l=>`<a href="${l[0]}" class="${page===l[2]?"active":""}">${l[1]}</a>`).join("")}
    <a href="${u?"dashboard.html":"login.html"}" class="${page==="dashboard"||page==="login"?"active":""}">${u?"Hi, "+esc(u.name.split(" ")[0]):"Log in"}</a></nav>
    <button class="icon-btn" id="themeBtn" title="Toggle theme">${document.documentElement.dataset.theme==="dark"?"☀️":"🌙"}</button>
    <button class="icon-btn" id="cartBtn">🧺 Cart<span class="cart-count" id="cartCount">0</span></button>
  </div>
  <div class="ticker"><div>${tickerText()}${tickerText()}</div></div>`;
  document.body.prepend(head);
  const foot=document.createElement("footer");foot.className="site";
  foot.innerHTML=`<div class="foot-grid">
    <div><a class="logo" href="index.html">Truck<b>Bites</b><span>.</span></a>
    <p>Eight independent food trucks, one city, zero boring lunches. Find us, order ahead, skip the queue.</p>
    <p>📞 <a href="tel:+15550142200" style="display:inline">+1 (555) 014-2200</a><br>✉️ <a href="mailto:hello@truckbites.example" style="display:inline">hello@truckbites.example</a></p></div>
    <div><h3>Eat</h3><a href="trucks.html">Find a truck</a><a href="menu.html">Full menu</a><a href="schedule.html">Weekly schedule</a><a href="catering.html">Catering &amp; hire</a></div>
    <div><h3>Company</h3><a href="about.html">Our story</a><a href="contact.html">Contact</a><a href="faq.html">FAQ</a><a href="policies.html">Policies</a></div>
    <div><h3>Nearby alerts</h3><p class="small">Get pinged when a truck parks near you. No spam, just lunch.</p>
    <form id="footAlert" style="display:flex;gap:8px;flex-wrap:wrap"><input id="footAlertEmail" type="email" placeholder="you@example.com" style="flex:1;min-width:170px"><button class="btn mustard small-btn" type="submit">Alert me</button></form>
    <p class="err" id="footAlertErr">Please enter a valid email address.</p></div>
  </div><div class="foot-bottom">© ${new Date().getFullYear()} TruckBites Collective · Eight trucks, one appetite · <a href="policies.html" style="display:inline">Privacy &amp; terms</a></div>`;
  document.body.appendChild(foot);
  const bar=document.createElement("div");bar.className="mobile-bar";
  bar.innerHTML=`<a href="trucks.html">📍 Find truck</a><a class="mid" href="menu.html">🍔 Menu</a><a href="tel:+15550142200">📞 Call</a>`;
  document.body.appendChild(bar);
  const scrim=document.createElement("div");scrim.className="scrim";scrim.id="scrim";document.body.appendChild(scrim);
  const drawer=document.createElement("aside");drawer.className="drawer";drawer.id="cartDrawer";
  drawer.innerHTML=`<div class="drawer-head"><h3 style="margin:0">Your order</h3><button class="icon-btn" id="closeCart" style="color:var(--ink);border-color:var(--border)">✕</button></div>
  <div class="drawer-body" id="cartBody"></div>
  <div class="drawer-foot" id="cartFoot"></div>`;
  document.body.appendChild(drawer);
  $("#burger").onclick=()=>$("#mainNav").classList.toggle("open");
  $("#themeBtn").onclick=()=>{const n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;store.set("tb_theme",n);$("#themeBtn").textContent=n==="dark"?"☀️":"🌙";toast(n==="dark"?"Night-market mode on 🌙":"Daylight mode on ☀️")};
  $("#cartBtn").onclick=openCart;$("#closeCart").onclick=closeCart;scrim.onclick=closeCart;
  $("#footAlert").onsubmit=e=>{e.preventDefault();const em=$("#footAlertEmail").value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){$("#footAlertErr").style.display="block";return}
    const alerts=store.get("tb_alerts",[]);alerts.push({id:Date.now(),email:em,area:"Anywhere in the city",cuisines:["All cuisines"],channel:"Email",paused:false});
    store.set("tb_alerts",alerts);$("#footAlertEmail").value="";$("#footAlertErr").style.display="none";toast("You're on the list — we'll ping you when a truck is near 📍")};
  renderCartCount();renderCart();
}
function tickerText(){
  const open=TRUCKS.filter(t=>truckStatus(t).state==="open");
  const bits=open.length?open.map(t=>{const s=truckStatus(t);return `🚚 ${t.name} at ${s.stop[0]} till ${fmtHour(s.stop[3])}`}).join(" &nbsp;·&nbsp; ")
    :TRUCKS.slice(0,4).map(t=>`🚚 ${t.name} — ${truckStatus(t).label}`).join(" &nbsp;·&nbsp; ");
  return `<span style="padding-right:60px">${bits} &nbsp;·&nbsp; 🎟️ FIRSTBITE = 20% off your first order</span>`;
}
function openCart(){$("#cartDrawer").classList.add("open");$("#scrim").classList.add("on");renderCart()}
function closeCart(){$("#cartDrawer").classList.remove("open");$("#scrim").classList.remove("on")}
function renderCartCount(){const el=$("#cartCount");if(el)el.textContent=cartCount()}
function renderCart(){
  const body=$("#cartBody"),foot=$("#cartFoot");if(!body)return;
  if(!cart.length){body.innerHTML=`<p style="text-align:center;padding:40px 0"><span style="font-size:3rem">🧺</span><br><b>Your basket is empty.</b><br><span class="muted">The trucks are firing up the grills…</span></p>
    <a class="btn wide" href="menu.html">Browse the menu</a>`;foot.innerHTML="";return}
  const mains=cart.reduce((a,c)=>a+(itemById(c.id).cat==="Mains"?c.qty:0),0);
  const toFree=8-(mains%8===0&&mains>0?8:mains%8);
  body.innerHTML=`<div class="panel" style="padding:14px;margin-bottom:16px"><b>🎟️ Stamp card:</b> ${mains%8}/8 mains toward a free one
    <div class="progress" style="margin-top:8px"><i style="width:${(mains%8)/8*100}%"></i></div>
    <span class="small muted">${toFree} more main${toFree===1?"":"s"} and the next one is on us.</span></div>`+
   cart.map((c,i)=>{const m=itemById(c.id);return `<div class="row" style="align-items:flex-start;padding:12px 0;border-bottom:2px dashed var(--border)">
    <img src="${m.img}" alt="${esc(m.name)}" style="width:64px;height:64px;object-fit:cover;border-radius:11px;border:2px solid var(--ink)">
    <div style="flex:1"><b>${esc(m.name)}</b><br><span class="small muted">${esc(truckById(m.truck).name)}${c.extras.length?" · +"+c.extras.map(esc).join(", "):""}${c.spice?" · "+spicyIcons(c.spice):""}</span>
    <div class="row" style="margin-top:7px"><span class="qty"><button data-dec="${i}">−</button>${c.qty}<button data-inc="${i}">+</button></span>
    <b>${money(c.unit*c.qty)}</b></div></div>
    <button class="chip" data-del="${i}" title="Remove">✕</button></div>`}).join("");
  foot.innerHTML=`<div class="row"><span>Subtotal</span><b>${money(cartSubtotal())}</b></div>
   <p class="small muted">Promo codes and pickup time at checkout. FIRSTBITE takes 20% off.</p>
   <a class="btn wide" href="checkout.html">Order ahead — checkout</a>
   <button class="btn ghost wide" id="clearCart" style="margin-top:10px">Clear basket</button>`;
  body.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>{cart[+b.dataset.inc].qty++;saveCart();renderCart()});
  body.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>{const i=+b.dataset.dec;cart[i].qty--;if(cart[i].qty<1)cart.splice(i,1);saveCart();renderCart()});
  body.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.del,1);saveCart();renderCart();toast("Removed from basket")});
  $("#clearCart").onclick=()=>{cart=[];saveCart();renderCart();toast("Basket cleared")};
}
function addToCart(id,extras,spice,qty){
  const m=itemById(id);if(!m||m.soldOut){toast("That one's sold out today 😔");return}
  extras=extras||[];spice=spice||0;qty=qty||1;
  const extraCost=extras.reduce((a,n)=>{const e=(EXTRAS[m.cat]||[]).find(x=>x[0]===n);return a+(e?e[1]:0)},0);
  const unit=+(m.price+extraCost).toFixed(2);
  const key=id+"|"+extras.slice().sort().join(",")+"|"+spice;
  const found=cart.find(c=>c.key===key);
  if(found)found.qty+=qty;else cart.push({key,id,extras,spice,qty,unit});
  saveCart();toast(`Added ${qty} × ${m.name} 🧺`);openCart();
}
function toggleFav(id){const i=favs.indexOf(id);if(i>=0){favs.splice(i,1);toast("Removed from favourites")}else{favs.push(id);toast("Saved to favourites ❤️")}store.set("tb_favs",favs)}

/* ---------- Cards ---------- */
function truckCard(t){
  const s=truckStatus(t);
  return `<article class="card"><div class="thumb"><img src="${t.img}" alt="${esc(t.name)} — ${esc(t.cuisine)}" loading="lazy">
  <span class="badge ${s.state==="open"?"open":"closed"}" style="position:absolute;top:10px;left:10px">${s.state==="open"?"● Open now":esc(s.label)}</span></div>
  <div class="body"><div class="row"><h3 style="margin:0">${esc(t.name)}</h3><span class="badge mustard">${t.price}</span></div>
  <span class="muted small">${esc(t.cuisine)} · ★ ${t.rating} (${t.reviews.toLocaleString()} reviews)</span>
  <p class="small" style="margin:0">${esc(t.tag)}</p>
  <p class="small" style="margin:0">📍 <b>${esc(s.stop[0])}</b>, ${esc(s.stop[1])} · ${fmtHour(s.stop[2])}–${fmtHour(s.stop[3])}<br>
  🚶 ${t.dist} km away · ⏱️ ~${t.wait} min queue${s.state!=="open"?` · ${s.state==="later"?"opens":"back"} in <b>${countdown(s.until)}</b>`:` · closes in <b>${countdown(s.until)}</b>`}</p>
  <div class="tagrow">${dietBadges(t.diet)}</div>
  <div class="row" style="margin-top:auto;padding-top:8px"><a class="btn small-btn" href="truck.html?id=${t.id}">Truck &amp; menu</a>
  <span><a class="chip" href="tel:${t.phone}" title="Call ${esc(t.name)}">📞</a>
  <a class="chip" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.stop[0]+" "+s.stop[1])}" target="_blank" rel="noopener" title="Directions">🧭</a></span></div>
  </div></article>`;
}
function itemCard(m){
  const fav=favs.includes(m.id);
  return `<article class="card"><div class="thumb"><img src="${m.img}" alt="${esc(m.name)}" loading="lazy">
  <button class="fav-btn" data-fav="${m.id}" title="Favourite">${fav?"❤️":"🤍"}</button>
  ${m.soldOut?`<div class="soldout">Sold out</div>`:""}
  <span class="badge tomato" style="position:absolute;bottom:10px;left:10px">${esc(truckById(m.truck).name)}</span></div>
  <div class="body"><div class="row"><h3 style="margin:0;font-size:1.15rem"><a href="item.html?id=${m.id}">${esc(m.name)}</a></h3><span class="price">${money(m.price)}</span></div>
  <span class="muted small">★ ${m.rating} · ${m.orders.toLocaleString()} orders · ${m.kcal} kcal ${spicyIcons(m.spicy)}</span>
  <p class="small" style="margin:0">${esc(m.desc)}</p>
  <div class="tagrow">${dietBadges(m.diet)}<span class="badge cream">${esc(m.cat)}</span></div>
  <div class="row" style="margin-top:auto;padding-top:8px"><a class="btn ghost small-btn" href="item.html?id=${m.id}">Customise</a>
  <button class="btn small-btn" data-add="${m.id}" ${m.soldOut?"disabled":""}>${m.soldOut?"Sold out":"Add +"}</button></div>
  </div></article>`;
}
function bindCards(root){
  (root||document).querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addToCart(b.dataset.add));
  (root||document).querySelectorAll("[data-fav]").forEach(b=>b.onclick=()=>{toggleFav(b.dataset.fav);b.textContent=favs.includes(b.dataset.fav)?"❤️":"🤍"});
}

/* ---------- Home ---------- */
function pageHome(){
  const open=TRUCKS.filter(t=>truckStatus(t).state==="open");
  const soon=TRUCKS.filter(t=>truckStatus(t).state!=="open").sort((a,b)=>truckStatus(a).until-truckStatus(b).until)[0];
  const todayEl=$("#todayStrip");
  if(todayEl){
    todayEl.innerHTML=(open.length?open:TRUCKS.slice(0,4)).map(t=>{const s=truckStatus(t);
      return `<a class="panel" href="truck.html?id=${t.id}" style="padding:16px;display:block">
      <span class="badge ${s.state==="open"?"open":"closed"}">${s.state==="open"?"● Open now":esc(s.label)}</span>
      <h3 style="margin:9px 0 2px">${esc(t.name)}</h3>
      <span class="small muted">📍 ${esc(s.stop[0])} · ${fmtHour(s.stop[2])}–${fmtHour(s.stop[3])} · ${t.dist} km · ~${t.wait} min queue</span></a>`}).join("");
  }
  const nextEl=$("#nextStop");
  if(nextEl&&soon){const s=truckStatus(soon);nextEl.innerHTML=`⏳ Next truck to fire up: <b>${esc(soon.name)}</b> at ${esc(s.stop[0])} — in <b>${countdown(s.until)}</b> (${fmtHour(s.stop[2])}).`}
  const best=$("#bestGrid");if(best){best.innerHTML=MENU.slice().sort((a,b)=>b.orders-a.orders).slice(0,4).map(itemCard).join("");bindCards(best)}
  const trucksEl=$("#homeTrucks");if(trucksEl)trucksEl.innerHTML=TRUCKS.slice(0,4).map(truckCard).join("");
  const news=$("#newsForm");
  if(news)news.onsubmit=e=>{e.preventDefault();const em=$("#newsEmail").value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){$("#newsErr").style.display="block";return}
    const alerts=store.get("tb_alerts",[]);alerts.push({id:Date.now(),email:em,area:"Anywhere in the city",cuisines:["All cuisines"],channel:"Email",paused:false});
    store.set("tb_alerts",alerts);$("#newsEmail").value="";$("#newsErr").style.display="none";toast("Nearby alerts on — see you at the hatch 📍")};
}

/* ---------- Locator ---------- */
function mapSVG(list){
  let streets="";
  for(let x=60;x<860;x+=95)streets+=`<line x1="${x}" y1="0" x2="${x-40}" y2="470" stroke="#e3d3ac" stroke-width="17"/>`;
  for(let y=55;y<470;y+=82)streets+=`<line x1="0" y1="${y}" x2="860" y2="${y+24}" stroke="#e3d3ac" stroke-width="17"/>`;
  const parks=`<rect x="95" y="300" width="150" height="95" rx="16" fill="#bfe3b4"/><text x="118" y="352" font-size="15" font-weight="700" fill="#3f6212">Botanical Gardens</text>
  <path d="M0 452 Q 300 405 560 448 T 860 430 L860 470 L0 470 Z" fill="#a8d8ea"/><text x="640" y="462" font-size="15" font-weight="700" fill="#155e75">River Lumen</text>
  <text x="60" y="42" font-size="15" font-weight="700" fill="#8a7a55">OLD DEPOT</text><text x="560" y="42" font-size="15" font-weight="700" fill="#8a7a55">CAMPUS NORTH</text>
  <text x="660" y="255" font-size="15" font-weight="700" fill="#8a7a55">STADIUM QUARTER</text><text x="250" y="440" font-size="15" font-weight="700" fill="#8a7a55">RIVERSIDE</text>`;
  const route=list.length>1?`<path class="route" d="M${list.map(t=>t.x+" "+t.y).join(" L")}"/>`:"";
  const pins=list.map((t,i)=>{const s=truckStatus(t);
    return `<g class="pin" data-pin="${t.id}"><circle cx="${t.x}" cy="${t.y}" r="21" fill="${s.state==="open"?t.color:"#8a8378"}"/><text x="${t.x}" y="${t.y+6}" text-anchor="middle">${i+1}</text>
    <text x="${t.x}" y="${t.y+40}" text-anchor="middle" font-size="14" fill="var(--ink)" style="fill:#4a3f2a">${esc(t.name)}</text></g>`}).join("");
  return `<svg viewBox="0 0 860 470" width="100%" role="img" aria-label="Stylised street map of truck locations">${streets}${parks}${route}${pins}
  <g><circle cx="425" cy="215" r="11" fill="#2563eb" stroke="#fff" stroke-width="3.5"/><text x="425" y="245" text-anchor="middle" font-size="14" font-weight="800" fill="#2563eb">You</text></g></svg>`;
}
function pageTrucks(){
  const cuisines=["All cuisines",...new Set(TRUCKS.map(t=>t.cuisine))];
  $("#cuisineSel").innerHTML=cuisines.map(c=>`<option>${esc(c)}</option>`).join("");
  function render(){
    const q=$("#truckSearch").value.trim().toLowerCase();
    const cu=$("#cuisineSel").value, openOnly=$("#openToggle").checked;
    const maxD=+$("#distRange").value, sort=$("#truckSort").value;
    $("#distVal").textContent=maxD.toFixed(1)+" km";
    let list=TRUCKS.filter(t=>(cu==="All cuisines"||t.cuisine===cu)&&t.dist<=maxD&&(!openOnly||truckStatus(t).state==="open")&&
      (!q||(t.name+" "+t.cuisine+" "+truckStatus(t).stop[0]+" "+truckStatus(t).stop[1]).toLowerCase().includes(q)));
    if(sort==="distance")list.sort((a,b)=>a.dist-b.dist);
    if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);
    if(sort==="wait")list.sort((a,b)=>a.wait-b.wait);
    $("#mapBox").innerHTML=mapSVG(list);
    $("#truckGrid").innerHTML=list.length?list.map(truckCard).join(""):`<div class="panel" style="grid-column:1/-1;text-align:center"><h3>No trucks match that</h3><p class="muted">Try widening the distance or clearing the open-now filter — the next service is never far away.</p><button class="btn mustard" id="resetTruckFilters">Reset filters</button></div>`;
    $("#truckCount").textContent=list.length+" of "+TRUCKS.length+" trucks";
    $$("#mapBox [data-pin]").forEach(p=>p.onclick=()=>{
      const t=truckById(p.dataset.pin);const s=truckStatus(t);
      $("#pinCard").innerHTML=`<div class="panel" style="border-color:${t.color}"><div class="row"><h3 style="margin:0">🚚 ${esc(t.name)}</h3>
      <span class="badge ${s.state==="open"?"open":"closed"}">${s.state==="open"?"● Open now":esc(s.label)}</span></div>
      <p class="small" style="margin:8px 0">📍 <b>${esc(s.stop[0])}</b>, ${esc(s.stop[1])} · ${fmtHour(s.stop[2])}–${fmtHour(s.stop[3])} · ${t.dist} km · ~${t.wait} min queue · ★ ${t.rating}</p>
      <div class="row" style="flex-wrap:wrap"><a class="btn small-btn" href="truck.html?id=${t.id}">See menu</a>
      <a class="btn ghost small-btn" href="tel:${t.phone}">📞 Call</a>
      <a class="btn ghost small-btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.stop[0]+" "+s.stop[1])}" target="_blank" rel="noopener">🧭 Directions</a></div></div>`;
      $("#pinCard").scrollIntoView({behavior:"smooth",block:"nearest"});
    });
    const r=$("#resetTruckFilters");if(r)r.onclick=()=>{$("#truckSearch").value="";$("#cuisineSel").value="All cuisines";$("#openToggle").checked=false;$("#distRange").value=3;render()};
  }
  ["truckSearch","cuisineSel","openToggle","distRange","truckSort"].forEach(id=>$("#"+id).addEventListener("input",render));
  render();
}

/* ---------- Truck detail ---------- */
function pageTruck(){
  const id=new URLSearchParams(location.search).get("id")||TRUCKS[0].id;
  const t=truckById(id)||TRUCKS[0];const s=truckStatus(t);const today=new Date().getDay();
  document.title=t.name+" — TruckBites";
  $("#truckHero").innerHTML=`<div class="hero-grid">
    <div><span class="eyebrow">${esc(t.cuisine)} · ${t.price}</span>
    <h1>${esc(t.name)}</h1><p class="lead">${esc(t.tag)}</p>
    <p><span class="badge ${s.state==="open"?"open":"closed"}">${s.state==="open"?"● Open now":esc(s.label)}</span>
    <span class="badge mustard">★ ${t.rating} · ${t.reviews.toLocaleString()} reviews</span> ${dietBadges(t.diet)}</p>
    <div class="panel" style="margin:20px 0"><h3 style="margin-top:0">📍 Today's stop</h3>
    <p style="margin:0"><b>${esc(s.stop[0])}</b>, ${esc(s.stop[1])} · ${fmtHour(s.stop[2])}–${fmtHour(s.stop[3])}<br>
    <span class="muted">${t.dist} km from you · ~${t.wait} min queue right now · ${s.state==="open"?"closes":"opens"} in <b>${countdown(s.until)}</b></span></p></div>
    <div class="hero-cta"><a class="btn" href="menu.html?truck=${t.id}">Order ahead</a>
    <a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.stop[0]+" "+s.stop[1])}" target="_blank" rel="noopener">🧭 Directions</a>
    <a class="btn mustard" href="tel:${t.phone}">📞 ${t.phone.replace("+1","")}</a></div></div>
    <div class="hero-img"><img src="${t.img}" alt="${esc(t.name)} signature dish"><span class="sticker" style="top:16px;left:16px">${esc(t.cuisine)}</span></div></div>`;
  $("#truckWeek").innerHTML=`<table><tr><th>Day</th><th>Stop</th><th>Area</th><th>Hours</th></tr>`+
    [0,1,2,3,4,5,6].map(off=>{const d=(today+off)%7;const st=t.stops[d];const date=new Date();date.setDate(date.getDate()+off);
      return `<tr class="${off===0?"today":""}"><td>${DAYS[d]} ${date.getDate()}/${date.getMonth()+1}${off===0?" · today":""}</td><td><b>${esc(st[0])}</b></td><td>${esc(st[1])}</td><td>${fmtHour(st[2])}–${fmtHour(st[3])}</td></tr>`}).join("")+"</table>";
  const items=MENU.filter(m=>m.truck===t.id);
  $("#truckMenu").innerHTML=items.map(itemCard).join("");bindCards($("#truckMenu"));
  $("#truckReviews").innerHTML=REVIEWS.map((r,i)=>`<div class="panel"><div class="review-stars">${"★".repeat(5-(i===3?1:0))}</div><p>“${esc(r[1])}”</p><b>${esc(r[0])}</b> <span class="muted">· ${esc(t.name)} regular</span></div>`).join("");
}

/* ---------- Menu ---------- */
function pageMenu(){
  const params=new URLSearchParams(location.search);
  const truckSel=$("#menuTruck");
  truckSel.innerHTML=`<option value="">All trucks</option>`+TRUCKS.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join("");
  if(params.get("truck"))truckSel.value=params.get("truck");
  let cat=params.get("cat")||"All";
  const cats=["All","Mains","Sides","Drinks","Desserts"];
  function chips(){$("#catChips").innerHTML=cats.map(c=>`<button class="chip ${c===cat?"on":""}" data-cat="${c}">${c}</button>`).join("");
    $$("#catChips [data-cat]").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;chips();render()})}
  function render(){
    const q=$("#menuSearch").value.trim().toLowerCase(), diet=$("#dietSel").value,
      spice=$("#spiceSel").value, maxP=+$("#priceRange").value, sort=$("#menuSort").value, tr=truckSel.value;
    $("#priceVal").textContent=money(maxP);
    let list=MENU.filter(m=>(cat==="All"||m.cat===cat)&&(!tr||m.truck===tr)&&m.price<=maxP&&
      (diet==="Any diet"||m.diet.includes(diet))&&
      (spice==="Any heat"||(spice==="No heat"&&m.spicy===0)||(spice==="Mild+"&&m.spicy>=1)||(spice==="Hot only"&&m.spicy>=2))&&
      (!q||(m.name+" "+m.cuisine+" "+m.desc+" "+truckById(m.truck).name).toLowerCase().includes(q)));
    if(sort==="price-low")list.sort((a,b)=>a.price-b.price);
    if(sort==="price-high")list.sort((a,b)=>b.price-a.price);
    if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);
    if(sort==="popular")list.sort((a,b)=>b.orders-a.orders);
    $("#menuGrid").innerHTML=list.length?list.map(itemCard).join(""):`<div class="panel" style="grid-column:1/-1;text-align:center"><h3>Nothing on the pass matches</h3><p class="muted">Loosen a filter or two — there's plenty cooking.</p><button class="btn mustard" id="resetMenu">Reset filters</button></div>`;
    $("#menuCount").textContent=list.length+" of "+MENU.length+" dishes";
    bindCards($("#menuGrid"));
    const r=$("#resetMenu");if(r)r.onclick=()=>{$("#menuSearch").value="";$("#dietSel").value="Any diet";$("#spiceSel").value="Any heat";$("#priceRange").value=17;truckSel.value="";cat="All";chips();render()};
  }
  ["menuSearch","dietSel","spiceSel","priceRange","menuSort","menuTruck"].forEach(id=>$("#"+id).addEventListener("input",render));
  chips();render();
}

/* ---------- Item page ---------- */
function pageItem(){
  const id=new URLSearchParams(location.search).get("id")||MENU[0].id;
  const m=itemById(id)||MENU[0];const t=truckById(m.truck);const s=truckStatus(t);
  document.title=m.name+" — TruckBites";
  let qty=1;
  $("#itemWrap").innerHTML=`<div class="hero-grid" style="align-items:start">
   <div class="hero-img"><img src="${m.img}" alt="${esc(m.name)}" style="height:430px">
   ${m.soldOut?`<div class="soldout">Sold out today</div>`:""}
   <span class="sticker" style="bottom:16px;left:16px">${money(m.price)}</span></div>
   <div><span class="eyebrow">${esc(m.cat)} · ${esc(m.cuisine)}</span>
   <h1 style="font-size:clamp(2.2rem,5vw,3.4rem)">${esc(m.name)}</h1>
   <p class="muted">★ ${m.rating} · ${m.orders.toLocaleString()} orders · from <a href="truck.html?id=${t.id}" style="text-decoration:underline"><b>${esc(t.name)}</b></a>
   (${s.state==="open"?"open now at "+esc(s.stop[0]):esc(s.label)})</p>
   <p class="lead">${esc(m.desc)}</p>
   <div class="tagrow">${dietBadges(m.diet)}${m.spicy?`<span class="badge tomato">${spicyIcons(m.spicy)} heat ${m.spicy}/3</span>`:`<span class="badge cream">No heat</span>`}</div>
   <div class="grid g3" style="margin:18px 0;gap:12px">
     <div class="kpi"><b>${m.kcal}</b><span class="muted small">kcal</span></div>
     <div class="kpi"><b>${money(m.price)}</b><span class="muted small">base price</span></div>
     <div class="kpi"><b>~${t.wait}m</b><span class="muted small">queue at truck</span></div></div>
   <p class="small"><b>Allergens:</b> ${esc(m.allergens)}. Ask the crew about anything else — they cook it, they know.</p>
   <h3>Make it yours</h3>
   <div id="extrasBox">${(EXTRAS[m.cat]||[]).map((e,i)=>`<label class="checkline"><input type="checkbox" data-extra="${esc(e[0])}" data-cost="${e[1]}"><span style="flex:1">${esc(e[0])}</span><b>${e[1]?("+"+money(e[1])):"Free"}</b></label>`).join("")}</div>
   <div class="field" style="margin:16px 0"><label>Spice level</label>
   <select id="spiceSel"><option value="0">No heat</option><option value="1">Mild 🌶</option><option value="2">Medium 🌶🌶</option><option value="3">Truck-hot 🌶🌶🌶</option></select></div>
   <div class="row" style="flex-wrap:wrap"><span class="qty"><button id="qDec">−</button><span id="qVal">1</span><button id="qInc">+</button></span>
   <button class="btn" id="addBtn" ${m.soldOut?"disabled":""}>${m.soldOut?"Sold out today":"Add to order · "+money(m.price)}</button>
   <button class="chip" id="favBtn">${favs.includes(m.id)?"❤️ Favourited":"🤍 Favourite"}</button></div>
   <p class="small muted">Order ahead and it's fired when you're 5 minutes out — pickup at ${esc(s.stop[0])}.</p>
   </div></div>`;
  $("#spiceSel").value=String(m.spicy);
  function total(){const ex=$$("#extrasBox input:checked").reduce((a,c)=>a+ +c.dataset.cost,0);
    $("#addBtn").textContent=m.soldOut?"Sold out today":`Add ${qty} to order · ${money((m.price+ex)*qty)}`}
  $$("#extrasBox input").forEach(c=>c.onchange=total);
  $("#qInc").onclick=()=>{qty=Math.min(20,qty+1);$("#qVal").textContent=qty;total()};
  $("#qDec").onclick=()=>{qty=Math.max(1,qty-1);$("#qVal").textContent=qty;total()};
  $("#addBtn").onclick=()=>addToCart(m.id,$$("#extrasBox input:checked").map(c=>c.dataset.extra),+$("#spiceSel").value,qty);
  $("#favBtn").onclick=e=>{toggleFav(m.id);e.target.textContent=favs.includes(m.id)?"❤️ Favourited":"🤍 Favourite"};
  const rel=MENU.filter(x=>x.id!==m.id&&(x.truck===m.truck||x.cat===m.cat)).slice(0,4);
  $("#relatedGrid").innerHTML=rel.map(itemCard).join("");bindCards($("#relatedGrid"));
  $("#itemReviews").innerHTML=REVIEWS.slice(0,3).map(r=>`<div class="panel"><div class="review-stars">★★★★★</div><p>“${esc(r[1])}”</p><b>${esc(r[0])}</b> <span class="muted">· ordered the ${esc(m.name)}</span></div>`).join("");
}

/* ---------- Schedule ---------- */
function pageSchedule(){
  const today=new Date().getDay();
  let day=today;
  function chips(){$("#dayChips").innerHTML=[0,1,2,3,4,5,6].map(off=>{const d=(today+off)%7;const date=new Date();date.setDate(date.getDate()+off);
    return `<button class="chip ${d===day?"on":""}" data-day="${d}">${off===0?"Today":DAYS[d].slice(0,3)} ${date.getDate()}/${date.getMonth()+1}</button>`}).join("");
    $$("#dayChips [data-day]").forEach(b=>b.onclick=()=>{day=+b.dataset.day;chips();render()})}
  function render(){
    const rows=TRUCKS.map(t=>({t,st:t.stops[day]})).sort((a,b)=>a.st[2]-b.st[2]);
    $("#schedTable").innerHTML=`<table><tr><th>Truck</th><th>Stop</th><th>Area</th><th>Hours</th><th>Status</th><th></th></tr>`+
     rows.map(({t,st})=>{const s=truckStatus(t);const isToday=day===today;
      return `<tr class="${isToday&&s.state==="open"?"today":""}"><td><a href="truck.html?id=${t.id}"><b>${esc(t.name)}</b></a><br><span class="small muted">${esc(t.cuisine)}</span></td>
      <td><b>${esc(st[0])}</b></td><td>${esc(st[1])}</td><td>${fmtHour(st[2])}–${fmtHour(st[3])}</td>
      <td>${isToday?`<span class="badge ${s.state==="open"?"open":"closed"}">${s.state==="open"?"● Open now":esc(s.label)}</span>`:`<span class="badge cream">${DAYS[day]}</span>`}</td>
      <td><a class="chip" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(st[0]+" "+st[1])}" target="_blank" rel="noopener">🧭</a>
      <a class="chip" href="tel:${t.phone}">📞</a></td></tr>`}).join("")+"</table>";
    const openNow=TRUCKS.filter(t=>truckStatus(t).state==="open");
    $("#schedNote").innerHTML=openNow.length?`🔥 <b>${openNow.length} truck${openNow.length===1?"":"s"} serving right now:</b> ${openNow.map(t=>esc(t.name)).join(", ")}.`
      :`🌙 All hatches are down right now — the next truck fires up in <b>${countdown(TRUCKS.map(t=>truckStatus(t).until).sort((a,b)=>a-b)[0])}</b>.`;
  }
  chips();render();
  const form=$("#alertForm");
  if(form)form.onsubmit=e=>{e.preventDefault();
    const email=$("#alertEmail").value.trim(),area=$("#alertArea").value,channel=$("#alertChannel").value;
    const cuisines=$$("#alertCuisines input:checked").map(c=>c.value);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){$("#alertErr").textContent="Please enter a valid email address.";$("#alertErr").style.display="block";return}
    if(!cuisines.length){$("#alertErr").textContent="Pick at least one cuisine you love.";$("#alertErr").style.display="block";return}
    const alerts=store.get("tb_alerts",[]);
    alerts.push({id:Date.now(),email,area,cuisines,channel,paused:false});
    store.set("tb_alerts",alerts);$("#alertErr").style.display="none";form.reset();
    toast(`Alerts on for ${area} — ${channel.toLowerCase()} ping when your trucks park 📍`)};
}

/* ---------- Catering ---------- */
const PACKAGES=[
{id:"hatch",name:"The Hatch",per:14,desc:"One truck, 2 hours of service, mains + sides for every guest, soft drinks included.",min:30},
{id:"full-send",name:"Full Send",per:22,desc:"Two trucks, 3 hours, mains, sides, desserts and a drinks station. Our wedding favourite.",min:60},
{id:"festival",name:"Festival Row",per:30,desc:"Three trucks, 4 hours, full menu access, late-night second service and a dedicated host.",min:120}];
function pageCatering(){
  let pkg=PACKAGES[1];
  $("#pkgGrid").innerHTML=PACKAGES.map(p=>`<article class="card"><div class="body">
    <span class="badge mustard">From ${p.min} guests</span><h3 style="margin:4px 0 0">${esc(p.name)}</h3>
    <span class="price">${money(p.per)}<span class="small muted"> / guest</span></span>
    <p class="small" style="margin:0">${esc(p.desc)}</p>
    <button class="btn ${p.id===pkg.id?"":"ghost"} small-btn" data-pkg="${p.id}" style="margin-top:auto">${p.id===pkg.id?"✓ Selected":"Choose "+esc(p.name)}</button></div></article>`).join("");
  function estimate(){
    const guests=Math.max(10,Math.min(2000,+$("#guests").value||0));
    const extras=$$("#caterExtras input:checked").reduce((a,c)=>a+ +c.dataset.cost*guests,0);
    const miles=Math.max(0,+$("#miles").value||0);
    const travel=miles<=10?0:Math.round((miles-10)*4);
    const total=pkg.per*guests+extras+travel;
    $("#estimate").innerHTML=`<div class="row"><span>${esc(pkg.name)} × ${guests} guests</span><b>${money(pkg.per*guests)}</b></div>
    <div class="row"><span>Add-ons</span><b>${money(extras)}</b></div>
    <div class="row"><span>Travel (${miles} mi${miles<=10?", first 10 free":""})</span><b>${travel?money(travel):"Free"}</b></div>
    <hr style="border:none;border-top:2.5px dashed var(--border)">
    <div class="row"><span class="cond" style="font-size:1.3rem">Estimate</span><span class="price">${money(total)}</span></div>
    <p class="small muted">${money(total/guests)} per guest all-in. Final quote confirmed within one working day.</p>`;
    return total;
  }
  $$("#pkgGrid [data-pkg]").forEach(b=>b.onclick=()=>{pkg=PACKAGES.find(p=>p.id===b.dataset.pkg);pageCateringRefresh(pkg);estimate()});
  function pageCateringRefresh(p){$$("#pkgGrid [data-pkg]").forEach(b=>{const on=b.dataset.pkg===p.id;b.className="btn small-btn"+(on?"":" ghost");b.textContent=on?"✓ Selected":"Choose "+PACKAGES.find(x=>x.id===b.dataset.pkg).name})}
  ["guests","miles"].forEach(id=>$("#"+id).addEventListener("input",estimate));
  $$("#caterExtras input").forEach(c=>c.onchange=estimate);
  const dateEl=$("#caterDate");const min=new Date();min.setDate(min.getDate()+3);
  dateEl.min=min.toISOString().slice(0,10);
  estimate();
  $("#caterForm").onsubmit=e=>{e.preventDefault();
    const name=$("#caterName").value.trim(),email=$("#caterEmail").value.trim(),phone=$("#caterPhone").value.trim(),
      date=dateEl.value,venue=$("#caterVenue").value.trim(),guests=+$("#guests").value,notes=$("#caterNotes").value.trim();
    const err=$("#caterErr");const fail=m=>{err.textContent=m;err.style.display="block"};
    if(name.length<2)return fail("Please tell us your name.");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail("Please enter a valid email address.");
    if(phone.replace(/\D/g,"").length<7)return fail("Please enter a phone number we can reach.");
    if(!date)return fail("Pick your event date (at least 3 days out).");
    if(guests<pkg.min)return fail(`${pkg.name} needs at least ${pkg.min} guests — or pick a smaller package.`);
    if(venue.length<3)return fail("Where are we parking? Add the venue or postcode.");
    err.style.display="none";
    const total=estimate();
    const bookings=store.get("tb_catering",[]);
    const ref="TB-C"+Math.random().toString(36).slice(2,8).toUpperCase();
    bookings.push({ref,pkg:pkg.name,guests,date,venue,name,email,phone,notes,estimate:total,status:"Quote requested",at:Date.now()});
    store.set("tb_catering",bookings);
    $("#caterForm").reset();$("#guests").value=80;$("#miles").value=8;estimate();
    toast(`Booking ${ref} received — quote on its way to ${email} 🎉`);
    $("#caterDone").innerHTML=`<div class="panel" style="border-color:var(--teal)"><h3 style="margin-top:0">🎉 Request ${ref} is in</h3>
    <p class="small" style="margin:0">${esc(pkg.name)} for ${guests} guests on ${esc(date)} at ${esc(venue)} — estimate <b>${money(total)}</b>.
    We'll confirm availability and the final quote within one working day. ${currentUser()?'Track it in your <a href="dashboard.html" style="text-decoration:underline"><b>dashboard</b></a>.':""}</p></div>`;
    $("#caterDone").scrollIntoView({behavior:"smooth"});
  };
}

/* ---------- Checkout ---------- */
function pageCheckout(){
  const wrap=$("#checkoutWrap");
  if(!cart.length){wrap.innerHTML=`<div class="panel" style="text-align:center;padding:48px"><span style="font-size:3rem">🧺</span>
    <h2>Nothing to check out yet</h2><p class="muted">Add something delicious first — the trucks are waiting.</p>
    <a class="btn" href="menu.html">Browse the menu</a></div>`;return}
  const truckIds=[...new Set(cart.map(c=>itemById(c.id).truck))];
  let promo=null,slot=null;
  const u=currentUser();
  wrap.innerHTML=`<div class="grid g2" style="align-items:start">
   <div class="panel"><h3>1 · Pickup</h3>
    <div class="field"><label>Pickup truck &amp; stop</label><select id="pickTruck">
    ${truckIds.map(id=>{const t=truckById(id);const s=truckStatus(t);return `<option value="${id}">${esc(t.name)} — ${esc(s.stop[0])} (${fmtHour(s.stop[2])}–${fmtHour(s.stop[3])})</option>`}).join("")}
    ${TRUCKS.filter(t=>!truckIds.includes(t.id)).map(t=>{const s=truckStatus(t);return `<option value="${t.id}">${esc(t.name)} — ${esc(s.stop[0])} (${fmtHour(s.stop[2])}–${fmtHour(s.stop[3])})</option>`}).join("")}
    </select></div>
    <div class="field" style="margin-top:14px"><label>Pickup time</label><div id="slotBox" style="display:flex;gap:9px;flex-wrap:wrap"></div></div>
    <h3 style="margin-top:26px">2 · Your details</h3>
    <div class="field"><label>Name</label><input id="coName" value="${u?esc(u.name):""}" placeholder="Your name"></div>
    <div class="field" style="margin-top:12px"><label>Mobile (for the ready text)</label><input id="coPhone" type="tel" value="${u?esc(u.phone||""):""}" placeholder="+1 555 000 1234"></div>
    <div class="field" style="margin-top:12px"><label>Notes for the crew</label><textarea id="coNotes" rows="2" placeholder="Allergies, extra napkins, birthday candle…"></textarea></div>
    <h3 style="margin-top:26px">3 · Payment</h3>
    <label class="checkline"><input type="radio" name="pay" value="Card at pickup" checked><span>💳 Card at the hatch</span></label>
    <label class="checkline"><input type="radio" name="pay" value="Cash at pickup"><span>💵 Cash at the hatch</span></label>
    <label class="checkline"><input type="radio" name="pay" value="Wallet"><span>📱 Mobile wallet</span></label>
   </div>
   <div class="panel"><h3>Your order</h3><div id="coLines"></div>
    <div style="display:flex;gap:9px;margin:16px 0"><input id="promoInput" placeholder="Promo code (try FIRSTBITE)" style="flex:1;text-transform:uppercase">
    <button class="btn mustard small-btn" id="promoBtn" type="button">Apply</button></div>
    <p class="err" id="promoErr"></p><div id="coTotals"></div>
    <p class="err" id="coErr"></p>
    <button class="btn wide" id="placeBtn" style="margin-top:14px">Place pickup order</button>
    <p class="small muted" style="text-align:center">No payment taken now — pay at the hatch. Free cancellation until we fire it.</p>
   </div></div><div id="orderDone"></div>`;
  function slots(){
    const t=truckById($("#pickTruck").value);const s=truckStatus(t);
    const base=new Date(Math.max(Date.now()+15*60000,s.until.getTime()&&s.state!=="open"?s.until.getTime()+10*60000:0));
    const out=[];const d=new Date(base);d.setMinutes(Math.ceil(d.getMinutes()/15)*15,0,0);
    for(let i=0;i<6;i++){out.push(new Date(d.getTime()+i*15*60000))}
    slot=out[0].toISOString();
    $("#slotBox").innerHTML=out.map((x,i)=>`<button type="button" class="slot ${i===0?"on":""}" data-slot="${x.toISOString()}">${x.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}${i===0?" · ASAP":""}</button>`).join("");
    $$("#slotBox [data-slot]").forEach(b=>b.onclick=()=>{slot=b.dataset.slot;$$("#slotBox .slot").forEach(x=>x.classList.toggle("on",x===b))});
  }
  function totals(){
    const sub=cartSubtotal(),disc=promo?sub*promo.off:0,tax=(sub-disc)*0.08,total=sub-disc+tax;
    $("#coLines").innerHTML=cart.map(c=>{const m=itemById(c.id);
      return `<div class="row small" style="padding:7px 0;border-bottom:2px dashed var(--border)"><span><b>${c.qty} × ${esc(m.name)}</b>${c.extras.length?`<br><span class="muted">+ ${c.extras.map(esc).join(", ")}</span>`:""}${c.spice?`<br><span class="muted">${spicyIcons(c.spice)}</span>`:""}</span><b>${money(c.unit*c.qty)}</b></div>`}).join("");
    $("#coTotals").innerHTML=`<div class="row"><span>Subtotal</span><b>${money(sub)}</b></div>
    ${promo?`<div class="row" style="color:var(--teal)"><span>Promo ${esc(promo.code)} (${esc(promo.label)})</span><b>−${money(disc)}</b></div>`:""}
    <div class="row"><span>Tax (8%)</span><b>${money(tax)}</b></div>
    <hr style="border:none;border-top:2.5px dashed var(--border)">
    <div class="row"><span class="cond" style="font-size:1.3rem">Total at hatch</span><span class="price">${money(total)}</span></div>`;
    return{ sub,disc,tax,total};
  }
  $("#pickTruck").onchange=slots;slots();totals();
  $("#promoBtn").onclick=()=>{
    const code=$("#promoInput").value.trim().toUpperCase();const err=$("#promoErr");
    if(PROMOS[code]){promo={code,...PROMOS[code]};err.style.display="none";toast(`Promo applied — ${promo.label} 🎟️`)}
    else{promo=null;err.textContent="That code isn't on the board. Try FIRSTBITE, TRUCK10 or CREW15.";err.style.display="block"}
    totals();
  };
  $("#placeBtn").onclick=()=>{
    const name=$("#coName").value.trim(),phone=$("#coPhone").value.trim(),err=$("#coErr");
    const fail=m=>{err.textContent=m;err.style.display="block"};
    if(name.length<2)return fail("Tell the crew whose name to shout — add your name.");
    if(phone.replace(/\D/g,"").length<7)return fail("Add a mobile number so we can text you when it's ready.");
    if(!slot)return fail("Pick a pickup time.");
    err.style.display="none";
    const t=truckById($("#pickTruck").value);const s=truckStatus(t);const tt=totals();
    const num="TB-"+Math.random().toString(36).slice(2,8).toUpperCase();
    const order={num,at:Date.now(),name,phone,truck:t.id,truckName:t.name,stop:s.stop[0],
      slot,pay:document.querySelector("input[name=pay]:checked").value,notes:$("#coNotes").value.trim(),
      lines:cart.map(c=>({...c,name:itemById(c.id).name,cat:itemById(c.id).cat})),
      subtotal:tt.sub,discount:tt.disc,tax:tt.tax,total:tt.total,promo:promo?promo.code:null,
      email:u?u.email:null,status:"Received"};
    const orders=store.get("tb_orders",[]);orders.unshift(order);store.set("tb_orders",orders);
    cart=[];saveCart();
    const slotTxt=new Date(slot).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
    wrap.innerHTML=`<div class="panel" style="text-align:center;padding:42px">
    <span style="font-size:3.2rem">🎉</span><h2>Order ${num} is in!</h2>
    <p class="lead" style="margin:0 auto">Pick up from <b>${esc(t.name)}</b> at <b>${esc(s.stop[0])}</b> around <b>${slotTxt}</b>.
    We'll text ${esc(phone)} when it hits the pass. Total at the hatch: <b>${money(tt.total)}</b> (${esc(order.pay.toLowerCase())}).</p>
    <div class="steps"><div class="step done">✓ Received</div><div class="step done">🔥 Firing soon</div><div class="step">🧺 On the pass</div><div class="step">😋 Collected</div></div>
    <div class="hero-cta" style="justify-content:center"><a class="btn" href="trucks.html">Track the truck</a>
    <a class="btn ghost" href="dashboard.html">My orders</a><a class="btn mustard" href="menu.html">Still hungry?</a></div></div>`;
    window.scrollTo({top:0,behavior:"smooth"});
  };
}

/* ---------- Accounts (salted SHA-256, stored only in this browser) ---------- */
async function hashPw(password,salt){
  const data=new TextEncoder().encode(salt+"::"+password);
  if(window.crypto&&crypto.subtle){
    const buf=await crypto.subtle.digest("SHA-256",data);
    return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
  }
  let h1=0x811c9dc5,h2=0x01000193;
  for(let r=0;r<5000;r++)for(const b of data){h1=Math.imul(h1^b,0x01000193)>>>0;h2=Math.imul(h2+b,0x85ebca6b)>>>0}
  return h1.toString(16).padStart(8,"0")+h2.toString(16).padStart(8,"0");
}
const newSalt=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,"0")).join("");
function pageSignup(){
  if(currentUser()){location.href="dashboard.html";return}
  $("#signupForm").onsubmit=async e=>{e.preventDefault();
    const name=$("#suName").value.trim(),email=$("#suEmail").value.trim().toLowerCase(),
      phone=$("#suPhone").value.trim(),pw=$("#suPw").value,pw2=$("#suPw2").value,err=$("#suErr");
    const fail=m=>{err.textContent=m;err.style.display="block"};
    if(name.length<2)return fail("Please enter your name.");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail("Please enter a valid email address.");
    if(users().some(u=>u.email===email))return fail("That email already has an account — log in instead.");
    if(pw.length<8)return fail("Password needs at least 8 characters.");
    if(pw!==pw2)return fail("Passwords don't match.");
    const salt=newSalt();
    const list=users();list.push({name,email,phone,salt,hash:await hashPw(pw,salt),joined:Date.now()});
    store.set("tb_users",list);store.set("tb_session",{email,at:Date.now()});
    toast("Welcome to the crew, "+name.split(" ")[0]+" 🚚");setTimeout(()=>location.href="dashboard.html",700);
  };
}
function pageLogin(){
  if(currentUser()){location.href="dashboard.html";return}
  $("#loginForm").onsubmit=async e=>{e.preventDefault();
    const email=$("#liEmail").value.trim().toLowerCase(),pw=$("#liPw").value,err=$("#liErr");
    const u=users().find(x=>x.email===email);
    if(!u||await hashPw(pw,u.salt)!==u.hash){err.textContent="Email or password doesn't match our board. Try again, or reset below.";err.style.display="block";return}
    store.set("tb_session",{email,at:Date.now()});
    toast("Welcome back, "+u.name.split(" ")[0]+" 👋");setTimeout(()=>location.href="dashboard.html",700);
  };
}
function pageForgot(){
  $("#forgotForm").onsubmit=async e=>{e.preventDefault();
    const email=$("#fpEmail").value.trim().toLowerCase(),pw=$("#fpPw").value,pw2=$("#fpPw2").value,err=$("#fpErr");
    const fail=m=>{err.textContent=m;err.style.display="block"};
    const list=users();const u=list.find(x=>x.email===email);
    if(!u)return fail("No account with that email on this device. Sign up instead — it takes a minute.");
    if(pw.length<8)return fail("New password needs at least 8 characters.");
    if(pw!==pw2)return fail("Passwords don't match.");
    u.salt=newSalt();u.hash=await hashPw(pw,u.salt);store.set("tb_users",list);
    store.set("tb_session",{email,at:Date.now()});
    toast("Password reset — you're logged in 🔑");setTimeout(()=>location.href="dashboard.html",800);
  };
}

/* ---------- Dashboard ---------- */
function pageDashboard(){
  const u=currentUser();
  if(!u){$("#dashWrap").innerHTML=`<div class="panel form-card" style="text-align:center"><span style="font-size:3rem">🔐</span>
    <h2>Crew members only</h2><p class="muted">Log in to see your orders, stamps, favourites and alerts.</p>
    <a class="btn wide" href="login.html">Log in</a><a class="btn ghost wide" href="signup.html" style="margin-top:10px">Create account</a></div>`;return}
  const orders=store.get("tb_orders",[]).filter(o=>o.email===u.email);
  const allOrders=store.get("tb_orders",[]);
  const mains=allOrders.filter(o=>o.email===u.email).reduce((a,o)=>a+o.lines.filter(l=>l.cat==="Mains").reduce((x,l)=>x+l.qty,0),0);
  const stamps=mains%8, freeEarned=Math.floor(mains/8);
  const catering=store.get("tb_catering",[]).filter(c=>c.email===u.email);
  const alerts=store.get("tb_alerts",[]);
  $("#dashWrap").innerHTML=`
  <div class="sec-head"><div><span class="eyebrow">Your dashboard</span><h2>Hey, ${esc(u.name.split(" ")[0])} 👋</h2>
  <p>Member since ${new Date(u.joined).toLocaleDateString([],{month:"long",year:"numeric"})} · ${esc(u.email)}</p></div>
  <button class="btn ghost" id="logoutBtn">Log out</button></div>
  <div class="grid g3" style="margin-bottom:24px">
    <div class="panel"><h3>🎟️ Stamp card</h3>
      <div class="stamps">${Array.from({length:8},(_,i)=>`<span class="stamp ${i<stamps?"full":""}">${i<stamps?"🍔":i+1}</span>`).join("")}</div>
      <p class="small muted">${stamps}/8 mains · ${8-stamps} to your next free main${freeEarned?` · ${freeEarned} free main${freeEarned===1?"":"s"} earned so far 🎉`:""}</p></div>
    <div class="kpi"><b>${orders.length}</b><span class="muted">pickup orders</span></div>
    <div class="kpi"><b>${favs.length}</b><span class="muted">favourite dishes</span></div>
  </div>
  <div class="grid g2" style="align-items:start">
   <div class="panel"><h3>🧺 Orders</h3><div id="dashOrders">
   ${orders.length?orders.map((o,i)=>`<div style="padding:12px 0;border-bottom:2px dashed var(--border)">
     <div class="row"><b>${esc(o.num)}</b><span class="badge mustard">${esc(o.status)}</span></div>
     <span class="small muted">${new Date(o.at).toLocaleString([],{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})} · ${esc(o.truckName)} at ${esc(o.stop)} · pickup ${new Date(o.slot).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}</span>
     <div class="small">${o.lines.map(l=>`${l.qty} × ${esc(l.name)}`).join(", ")}</div>
     <div class="row" style="margin-top:7px"><b>${money(o.total)}</b><button class="btn small-btn ghost" data-reorder="${i}">Reorder</button></div></div>`).join("")
   :`<p class="muted">No orders yet. Your first one's 20% off with <b>FIRSTBITE</b>.</p><a class="btn" href="menu.html">See the menu</a>`}
   </div></div>
   <div>
    <div class="panel" style="margin-bottom:20px"><h3>❤️ Favourites</h3>
    ${favs.length?`<div class="grid g2" style="gap:14px">${favs.map(id=>itemById(id)).filter(Boolean).map(itemCard).join("")}</div>`
      :`<p class="muted">Tap the heart on any dish and it lives here.</p><a class="btn ghost" href="menu.html">Find a favourite</a>`}</div>
    <div class="panel" style="margin-bottom:20px"><h3>🎪 Catering bookings</h3>
    ${catering.length?catering.map(c=>`<div style="padding:10px 0;border-bottom:2px dashed var(--border)">
      <div class="row"><b>${esc(c.ref)} · ${esc(c.pkg)}</b><span class="badge teal">${esc(c.status)}</span></div>
      <span class="small muted">${esc(c.date)} · ${c.guests} guests · ${esc(c.venue)} · estimate ${money(c.estimate)}</span></div>`).join("")
      :`<p class="muted">No events booked yet.</p><a class="btn ghost" href="catering.html">Plan an event</a>`}</div>
    <div class="panel" style="margin-bottom:20px"><h3>📍 Nearby alerts</h3><div id="dashAlerts">
    ${alerts.length?alerts.map((a,i)=>`<div class="row" style="padding:10px 0;border-bottom:2px dashed var(--border);flex-wrap:wrap">
      <span class="small"><b>${esc(a.area)}</b> · ${a.cuisines.map(esc).join(", ")}<br><span class="muted">${esc(a.channel)} to ${esc(a.email)}${a.paused?" · paused":""}</span></span>
      <span><button class="chip" data-pause="${i}">${a.paused?"Resume":"Pause"}</button>
      <button class="chip" data-delalert="${i}">Delete</button></span></div>`).join("")
      :`<p class="muted">No alerts set. <a href="schedule.html" style="text-decoration:underline"><b>Set one up</b></a> and never miss your truck.</p>`}
    </div></div>
    <div class="panel"><h3>👤 Profile</h3>
      <div class="field"><label>Name</label><input id="pfName" value="${esc(u.name)}"></div>
      <div class="field" style="margin-top:12px"><label>Mobile</label><input id="pfPhone" value="${esc(u.phone||"")}" placeholder="+1 555 000 1234"></div>
      <p class="err" id="pfErr"></p>
      <button class="btn mustard" id="pfSave" style="margin-top:14px">Save profile</button></div>
   </div>
  </div>`;
  bindCards($("#dashWrap"));
  $("#logoutBtn").onclick=()=>{localStorage.removeItem("tb_session");toast("Logged out — see you at the hatch 👋");setTimeout(()=>location.href="index.html",700)};
  $$("[data-reorder]").forEach(b=>b.onclick=()=>{const o=orders[+b.dataset.reorder];let added=0;
    o.lines.forEach(l=>{const m=itemById(l.id);if(m&&!m.soldOut){const key=l.key||l.id+"||0";
      const found=cart.find(c=>c.key===key);
      if(found)found.qty+=l.qty;else cart.push({key,id:l.id,extras:l.extras||[],spice:l.spice||0,qty:l.qty,unit:l.unit});
      added++}});
    saveCart();toast(added?"Order loaded back into your basket 🧺":"Those dishes are sold out today 😔");if(added)openCart()});
  $$("[data-pause]").forEach(b=>b.onclick=()=>{const a=store.get("tb_alerts",[]);a[+b.dataset.pause].paused=!a[+b.dataset.pause].paused;store.set("tb_alerts",a);pageDashboard();toast(a[+b.dataset.pause].paused?"Alert paused":"Alert resumed 📍")});
  $$("[data-delalert]").forEach(b=>b.onclick=()=>{const a=store.get("tb_alerts",[]);a.splice(+b.dataset.delalert,1);store.set("tb_alerts",a);pageDashboard();toast("Alert deleted")});
  $("#pfSave").onclick=()=>{const name=$("#pfName").value.trim(),phone=$("#pfPhone").value.trim();
    if(name.length<2){$("#pfErr").textContent="Name can't be empty.";$("#pfErr").style.display="block";return}
    const list=users();const me=list.find(x=>x.email===u.email);me.name=name;me.phone=phone;store.set("tb_users",list);
    toast("Profile saved ✓");setTimeout(pageDashboard,600)};
}

/* ---------- Contact ---------- */
function pageContact(){
  $("#contactForm").onsubmit=e=>{e.preventDefault();
    const name=$("#ctName").value.trim(),email=$("#ctEmail").value.trim(),topic=$("#ctTopic").value,msg=$("#ctMsg").value.trim(),err=$("#ctErr");
    const fail=m=>{err.textContent=m;err.style.display="block"};
    if(name.length<2)return fail("Please add your name.");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail("Please enter a valid email address.");
    if(msg.length<10)return fail("Give us a little more detail (10+ characters).");
    const msgs=store.get("tb_msgs",[]);msgs.push({name,email,topic,msg,at:Date.now()});store.set("tb_msgs",msgs);
    err.style.display="none";e.target.reset();
    toast("Message sent — we reply within one working day ✉️");
    $("#ctDone").innerHTML=`<div class="panel" style="border-color:var(--teal);margin-top:16px"><b>Thanks, ${esc(name.split(" ")[0])}.</b> Your ${esc(topic.toLowerCase())} message is with the crew. Urgent? Call <a href="tel:+15550142200" style="text-decoration:underline"><b>+1 (555) 014-2200</b></a>.</div>`;
  };
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded",()=>{
  buildChrome();
  const page=document.body.dataset.page;
  ({home:pageHome,trucks:pageTrucks,truck:pageTruck,menu:pageMenu,item:pageItem,schedule:pageSchedule,
    catering:pageCatering,checkout:pageCheckout,login:pageLogin,signup:pageSignup,forgot:pageForgot,
    dashboard:pageDashboard,contact:pageContact}[page]||(()=>{}))();
});
