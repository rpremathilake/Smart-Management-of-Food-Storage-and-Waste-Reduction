import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, Refrigerator, Trash2, ChartNoAxesCombined, Leaf,
  Bell, Search, Plus, LogOut, Menu, X, CalendarDays, Package,
  AlertTriangle, CircleDollarSign, Sprout, Pencil, Trash, CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import api from './api';

const todayText = new Date().toISOString().slice(0, 10);
const emptyFood = {
  name: '', category: 'Vegetables', quantity: 1, unit: 'items',
  expiryDate: todayText, location: 'Refrigerator', minimumStock: 1, price: 0
};

function App() {
  const [token, setToken] = useState(localStorage.getItem('foodToken'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('foodUser') || 'null'));
  const [page, setPage] = useState('Dashboard');
  const [foods, setFoods] = useState([]);
  const [waste, setWaste] = useState([]);
  const [dashboard, setDashboard] = useState({});
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showFoodForm, setShowFoodForm] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [foodForm, setFoodForm] = useState(emptyFood);
  const [showWasteForm, setShowWasteForm] = useState(false);
  const [wasteForm, setWasteForm] = useState({
    foodName: '', quantity: 1, unit: 'items', reason: 'Expired',
    estimatedCost: 0, foodId: ''
  });
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [mobileOpen, setMobileOpen] = useState(false);

  // Load all information after login.
  async function loadData() {
    if (!token) return;
    setLoading(true);
    try {
      const [foodRes, wasteRes, dashboardRes] = await Promise.all([
        api.get('/foods'), api.get('/waste'), api.get('/dashboard')
      ]);
      setFoods(foodRes.data);
      setWaste(wasteRes.data);
      setDashboard(dashboardRes.data);
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not load information');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, [token]);

  function showMessage(message) {
    setNotice(message);
    setTimeout(() => setNotice(''), 3000);
  }

  async function handleAuth(event) {
    event.preventDefault();
    try {
      const route = authMode === 'login' ? '/auth/login' : '/auth/register';
      const response = await api.post(route, authForm);
      localStorage.setItem('foodToken', response.data.token);
      localStorage.setItem('foodUser', JSON.stringify(response.data.user));
      setToken(response.data.token);
      setUser(response.data.user);
      showMessage('Welcome to FreshKeep!');
    } catch (error) {
      showMessage(error.response?.data?.message || 'Authentication failed');
    }
  }

  function logout() {
    localStorage.removeItem('foodToken');
    localStorage.removeItem('foodUser');
    setToken(null);
    setUser(null);
    setFoods([]);
    setWaste([]);
  }

  function openAddFood() {
    setEditingFood(null);
    setFoodForm(emptyFood);
    setShowFoodForm(true);
  }

  function openEditFood(food) {
    setEditingFood(food._id);
    setFoodForm({
      name: food.name, category: food.category, quantity: food.quantity,
      unit: food.unit, expiryDate: food.expiryDate.slice(0, 10),
      location: food.location, minimumStock: food.minimumStock, price: food.price
    });
    setShowFoodForm(true);
  }

  async function saveFood(event) {
    event.preventDefault();
    try {
      if (editingFood) await api.put(`/foods/${editingFood}`, foodForm);
      else await api.post('/foods', foodForm);
      setShowFoodForm(false);
      showMessage(editingFood ? 'Food item updated' : 'Food item added');
      loadData();
    } catch (error) {
      showMessage(error.response?.data?.message || 'Could not save food item');
    }
  }

  async function deleteFood(id) {
    if (!window.confirm('Delete this food item?')) return;
    try {
      await api.delete(`/foods/${id}`);
      showMessage('Food item deleted');
      loadData();
    } catch {
      showMessage('Could not delete food item');
    }
  }

  function openWaste(food = null) {
    setWasteForm({
      foodName: food?.name || '', quantity: 1, unit: food?.unit || 'items',
      reason: 'Expired', estimatedCost: food?.price || 0, foodId: food?._id || ''
    });
    setShowWasteForm(true);
  }

  async function saveWaste(event) {
    event.preventDefault();
    try {
      await api.post('/waste', wasteForm);
      setShowWasteForm(false);
      showMessage('Waste record saved');
      loadData();
    } catch (error) {
      showMessage(error.response?.data?.message || 'Could not save waste record');
    }
  }

  const filteredFoods = useMemo(() => foods.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(search.toLowerCase());
    const days = Math.ceil((new Date(food.expiryDate) - new Date(new Date().setHours(0,0,0,0))) / 86400000);
    const matchesFilter = filter === 'All' ||
      (filter === 'Expiring soon' && days >= 0 && days <= 7) ||
      (filter === 'Expired' && days < 0) ||
      (filter === 'Low stock' && food.quantity <= food.minimumStock);
    return matchesSearch && matchesFilter;
  }), [foods, search, filter]);

  const chartData = useMemo(() => {
    // Group waste cost by month for a simple report chart.
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return months.map((month, index) => ({
      month,
      cost: waste.filter(item => new Date(item.wastedAt).getMonth() === index &&
        new Date(item.wastedAt).getFullYear() === new Date().getFullYear())
        .reduce((sum, item) => sum + Number(item.estimatedCost || 0), 0)
    }));
  }, [waste]);

  if (!token) {
    return <AuthScreen mode={authMode} setMode={setAuthMode} form={authForm}
      setForm={setAuthForm} onSubmit={handleAuth} notice={notice} />;
  }

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Inventory', icon: Refrigerator },
    { name: 'Waste Tracker', icon: Trash2 },
    { name: 'Reports', icon: ChartNoAxesCombined }
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand"><span className="brand-icon"><Leaf size={22}/></span><span>freshkeep<span className="brand-dot">.</span><small>SMART FOOD CARE</small></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {navItems.map(item => <button key={item.name}
            className={`nav-link ${page === item.name ? 'active' : ''}`}
            onClick={() => { setPage(item.name); setMobileOpen(false); }}>
            <item.icon size={19}/><span>{item.name}</span>
            {item.name === 'Inventory' && <span className="nav-count">{foods.length}</span>}
          </button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="tip-card"><span className="tip-icon"><Sprout size={18}/></span><b>Small steps, less waste.</b><p>Plan your meals and use food before it expires.</p></div>
          <button className="nav-link logout" onClick={logout}><LogOut size={18}/> Sign out</button>
          <div className="profile"><div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div><div><b>{user?.name || 'User'}</b><small>Personal workspace</small></div></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button>
          <div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div>
          <div className="top-actions"><span className="date-label"><CalendarDays size={16}/> {new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span><button className="icon-button" title="Notifications"><Bell size={18}/></button><div className="avatar small-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div></div>
        </header>

        {notice && <div className="toast"><CheckCircle2 size={17}/>{notice}</div>}
        <div className="page-content">
          {loading && <div className="loading-line">Refreshing your food data...</div>}
          {page === 'Dashboard' && <Dashboard dashboard={dashboard} foods={foods} onAdd={openAddFood} onWaste={openWaste} setPage={setPage}/>}
          {page === 'Inventory' && <Inventory foods={filteredFoods} search={search} setSearch={setSearch}
            filter={filter} setFilter={setFilter} onAdd={openAddFood} onEdit={openEditFood}
            onDelete={deleteFood} onWaste={openWaste}/>}
          {page === 'Waste Tracker' && <WasteTracker waste={waste} onAdd={() => openWaste()}/>}
          {page === 'Reports' && <Reports waste={waste} foods={foods} chartData={chartData}/>}
        </div>
      </main>

      {showFoodForm && <Modal title={editingFood ? 'Edit food item' : 'Add food item'} onClose={() => setShowFoodForm(false)}>
        <form className="form-grid" onSubmit={saveFood}>
          <Field label="Food name"><input required value={foodForm.name} onChange={e => setFoodForm({...foodForm,name:e.target.value})} placeholder="e.g. Fresh milk"/></Field>
          <Field label="Category"><select value={foodForm.category} onChange={e => setFoodForm({...foodForm,category:e.target.value})}>{['Vegetables','Fruits','Dairy','Meat & Fish','Bakery','Grains','Drinks','Other'].map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Quantity"><input type="number" min="0" step="0.1" required value={foodForm.quantity} onChange={e=>setFoodForm({...foodForm,quantity:e.target.value})}/></Field>
          <Field label="Unit"><select value={foodForm.unit} onChange={e=>setFoodForm({...foodForm,unit:e.target.value})}>{['items','kg','g','L','ml','packs','bottles'].map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Expiry date"><input type="date" required value={foodForm.expiryDate} onChange={e=>setFoodForm({...foodForm,expiryDate:e.target.value})}/></Field>
          <Field label="Storage location"><select value={foodForm.location} onChange={e=>setFoodForm({...foodForm,location:e.target.value})}>{['Refrigerator','Freezer','Pantry','Cupboard'].map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Minimum stock alert"><input type="number" min="0" value={foodForm.minimumStock} onChange={e=>setFoodForm({...foodForm,minimumStock:e.target.value})}/></Field>
          <Field label="Estimated unit cost (LKR)"><input type="number" min="0" value={foodForm.price} onChange={e=>setFoodForm({...foodForm,price:e.target.value})}/></Field>
          <div className="modal-actions"><button type="button" className="btn-secondary" onClick={()=>setShowFoodForm(false)}>Cancel</button><button className="btn-primary">{editingFood ? 'Save changes' : 'Add to inventory'}</button></div>
        </form>
      </Modal>}

      {showWasteForm && <Modal title="Record food waste" onClose={() => setShowWasteForm(false)}>
        <form className="form-grid" onSubmit={saveWaste}>
          <Field label="Food name"><input required value={wasteForm.foodName} onChange={e=>setWasteForm({...wasteForm,foodName:e.target.value})} placeholder="Food item"/></Field>
          <Field label="Quantity wasted"><input type="number" min="0.01" step="0.1" required value={wasteForm.quantity} onChange={e=>setWasteForm({...wasteForm,quantity:e.target.value})}/></Field>
          <Field label="Unit"><select value={wasteForm.unit} onChange={e=>setWasteForm({...wasteForm,unit:e.target.value})}>{['items','kg','g','L','ml','packs','bottles'].map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Reason"><select value={wasteForm.reason} onChange={e=>setWasteForm({...wasteForm,reason:e.target.value})}>{['Expired','Spoiled','Too much prepared','Leftovers','Other'].map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Estimated cost (LKR)"><input type="number" min="0" value={wasteForm.estimatedCost} onChange={e=>setWasteForm({...wasteForm,estimatedCost:e.target.value})}/></Field>
          <div className="modal-actions"><button type="button" className="btn-secondary" onClick={()=>setShowWasteForm(false)}>Cancel</button><button className="btn-primary">Save waste record</button></div>
        </form>
      </Modal>}
    </div>
  );
}

function AuthScreen({mode,setMode,form,setForm,onSubmit,notice}) {
  return <div className="auth-page"><div className="auth-art"><div className="auth-brand"><Leaf/> freshkeep.</div><div className="auth-message"><span className="eyebrow">A FRESHER WAY TO MANAGE FOOD</span><h1>Love your food.<br/><em>Waste less.</em></h1><p>Keep track of what you have, know what needs attention, and make every ingredient count.</p><div className="auth-pills"><span>✦ Smart inventory</span><span>✦ Expiry reminders</span><span>✦ Less food waste</span></div></div><div className="auth-art-footer">A little care goes a long way. <span>♧</span></div></div>
    <div className="auth-form-side"><form className="auth-form" onSubmit={onSubmit}><div className="mobile-brand"><Leaf/> freshkeep.</div><span className="eyebrow">{mode==='login'?'WELCOME BACK':'GET STARTED'}</span><h2>{mode==='login'?'Good to see you again':'Create your account'}</h2><p className="muted">{mode==='login'?'Sign in to check on your food inventory.':'Start making your kitchen a little more sustainable.'}</p>
      {mode==='register'&&<Field label="Your name"><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Enter your name"/></Field>}
      <Field label="Email address"><input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></Field>
      <Field label="Password"><input type="password" required minLength="6" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 6 characters"/></Field>
      {notice&&<div className="form-error">{notice}</div>}
      <button className="btn-primary auth-submit">{mode==='login'?'Sign in':'Create account'} <span>→</span></button>
      <p className="auth-switch">{mode==='login'?"New to FreshKeep?":"Already have an account?"} <button type="button" onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Create an account':'Sign in'}</button></p>
    </form></div></div>;
}

function Dashboard({dashboard,foods,onAdd,onWaste,setPage}) {
  const urgent = foods.filter(f => {
    const days = Math.ceil((new Date(f.expiryDate)-new Date(new Date().setHours(0,0,0,0)))/86400000);
    return days >= 0 && days <= 7 && f.quantity > 0;
  }).sort((a,b)=>new Date(a.expiryDate)-new Date(b.expiryDate)).slice(0,4);
  const low = foods.filter(f=>f.quantity<=f.minimumStock).slice(0,3);
  return <><div className="welcome-row"><div><span className="eyebrow">YOUR FOOD AT A GLANCE</span><h1>Good day! <span className="wave">✳</span></h1><p className="muted">A little planning today means less waste tomorrow.</p></div><button className="btn-primary" onClick={onAdd}><Plus size={18}/> Add food item</button></div>
    <div className="hero-banner"><div><span className="hero-tag">YOUR DAILY REMINDER</span><h2>Make every bite count.</h2><p>Check your expiry dates and give your ingredients a delicious purpose.</p><button className="hero-link" onClick={()=>setPage('Inventory')}>View my inventory <span>→</span></button></div><div className="hero-illustration"><div className="sun-shape"/><div className="food-emoji">🥑</div><div className="leaf-emoji">🌿</div><div className="food-emoji second">🍋</div></div></div>
    <div className="stats-grid">
      <Stat icon={Package} label="Total food items" value={dashboard.totalItems??foods.length} note="In your inventory" tone="green"/>
      <Stat icon={CalendarDays} label="Expiring soon" value={dashboard.expiringSoon??0} note="Within the next 7 days" tone="orange"/>
      <Stat icon={AlertTriangle} label="Expired items" value={dashboard.expired??0} note="Needs your attention" tone="red"/>
      <Stat icon={CircleDollarSign} label="Waste cost" value={`LKR ${Number(dashboard.totalWasteCost||0).toLocaleString()}`} note="Estimated total recorded" tone="purple"/>
    </div>
    <div className="content-grid"><section className="panel"><div className="panel-heading"><div><h3>Use these soon</h3><p>Food that deserves a little attention</p></div><button className="text-link" onClick={()=>setPage('Inventory')}>See all →</button></div>
      {urgent.length===0?<Empty icon={Sprout} title="You're all clear!" text="No food items are expiring in the next 7 days."/>:<div className="expiry-list">{urgent.map(food=><div className="expiry-item" key={food._id}><div className="food-avatar">{categoryEmoji(food.category)}</div><div className="expiry-info"><b>{food.name}</b><small>{food.quantity} {food.unit} · {food.location}</small></div><ExpiryBadge date={food.expiryDate}/><button className="tiny-action" title="Record waste" onClick={()=>onWaste(food)}><Trash2 size={16}/></button></div>)}</div>}
    </section><section className="panel"><div className="panel-heading"><div><h3>Stock watch</h3><p>Items running low</p></div><span className="soft-count">{low.length} items</span></div>
      {low.length===0?<Empty icon={CheckCircle2} title="Stock looks good" text="No low-stock items right now."/>:<div className="stock-list">{low.map(f=><div className="stock-item" key={f._id}><span className="stock-dot"/><div><b>{f.name}</b><small>{f.quantity} {f.unit} remaining</small></div><span className="low-label">Low</span></div>)}</div>}
      <button className="outline-full" onClick={()=>setPage('Inventory')}>Manage inventory</button>
    </section></div>
    <div className="bottom-note"><div className="note-icon"><Leaf size={19}/></div><div><b>Every ingredient has a purpose.</b><p>Store food properly, plan meals ahead, and help reduce food waste one day at a time.</p></div></div>
  </>;
}

function Inventory({foods,search,setSearch,filter,setFilter,onAdd,onEdit,onDelete,onWaste}) {
  return <><div className="page-title-row"><div><span className="eyebrow">KEEP THINGS FRESH</span><h1>Food inventory</h1><p className="muted">Everything in your kitchen, all in one place.</p></div><button className="btn-primary" onClick={onAdd}><Plus size={18}/> Add food item</button></div>
    <div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search food items..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Expiring soon</option><option>Expired</option><option>Low stock</option></select></div>
    <div className="panel table-panel"><div className="table-top"><div><h3>Your food items</h3><p>{foods.length} items found</p></div><span className="soft-count">Sorted by expiry date</span></div>
      {foods.length===0?<Empty icon={Refrigerator} title="Your inventory is empty" text="Add your first food item to start tracking it."/>:<div className="table-scroll"><table><thead><tr><th>FOOD ITEM</th><th>CATEGORY</th><th>QUANTITY</th><th>LOCATION</th><th>EXPIRY DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{foods.map(f=><tr key={f._id}><td><div className="table-food"><span className="food-avatar small-food">{categoryEmoji(f.category)}</span><b>{f.name}</b></div></td><td>{f.category}</td><td>{f.quantity} {f.unit}</td><td>{f.location}</td><td>{new Date(f.expiryDate).toLocaleDateString()}</td><td><ExpiryBadge date={f.expiryDate} quantity={f.quantity} min={f.minimumStock}/></td><td><div className="action-group"><button title="Edit" onClick={()=>onEdit(f)}><Pencil size={15}/></button><button title="Record waste" onClick={()=>onWaste(f)}><Trash2 size={15}/></button><button title="Delete" onClick={()=>onDelete(f._id)}><Trash size={15}/></button></div></td></tr>)}</tbody></table></div>}
    </div></>;
}

function WasteTracker({waste,onAdd}) {
  const total = waste.reduce((sum,item)=>sum+Number(item.estimatedCost||0),0);
  const quantity = waste.reduce((sum,item)=>sum+Number(item.quantity||0),0);
  return <><div className="page-title-row"><div><span className="eyebrow">LEARN FROM EVERY BITE</span><h1>Waste tracker</h1><p className="muted">Understand what gets wasted and why.</p></div><button className="btn-primary" onClick={onAdd}><Plus size={18}/> Record waste</button></div>
    <div className="stats-grid two-stats"><Stat icon={Trash2} label="Waste records" value={waste.length} note="Total recorded events" tone="orange"/><Stat icon={CircleDollarSign} label="Estimated cost" value={`LKR ${total.toLocaleString()}`} note="Value of recorded waste" tone="purple"/><Stat icon={Package} label="Quantity wasted" value={quantity.toLocaleString()} note="Combined quantity (mixed units)" tone="red"/></div>
    <div className="panel table-panel"><div className="table-top"><div><h3>Waste history</h3><p>Your recorded food waste</p></div></div>
      {waste.length===0?<Empty icon={Sprout} title="No waste recorded yet" text="That's a good start. Add a record when food is wasted."/>:<div className="table-scroll"><table><thead><tr><th>FOOD</th><th>QUANTITY</th><th>REASON</th><th>ESTIMATED COST</th><th>DATE</th></tr></thead><tbody>{waste.map(item=><tr key={item._id}><td><b>{item.foodName}</b></td><td>{item.quantity} {item.unit}</td><td><span className="reason-pill">{item.reason}</span></td><td>LKR {Number(item.estimatedCost||0).toLocaleString()}</td><td>{new Date(item.wastedAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>}
    </div></>;
}

function Reports({waste,foods,chartData}) {
  const total = waste.reduce((sum,item)=>sum+Number(item.estimatedCost||0),0);
  const reasons = ['Expired','Spoiled','Too much prepared','Leftovers','Other'].map(reason=>({reason,count:waste.filter(x=>x.reason===reason).length})).filter(x=>x.count);
  return <><div className="page-title-row"><div><span className="eyebrow">YOUR IMPACT</span><h1>Reports & insights</h1><p className="muted">A simple look at your food storage habits.</p></div></div>
    <div className="stats-grid"><Stat icon={Package} label="Inventory items" value={foods.length} note="Currently stored" tone="green"/><Stat icon={Trash2} label="Waste records" value={waste.length} note="Records saved" tone="orange"/><Stat icon={CircleDollarSign} label="Estimated waste cost" value={`LKR ${total.toLocaleString()}`} note="All recorded waste" tone="purple"/><Stat icon={Sprout} label="Food care" value={foods.filter(f=>new Date(f.expiryDate)>=new Date()).length} note="Not yet expired" tone="green"/></div>
    <div className="content-grid reports-grid"><section className="panel"><div className="panel-heading"><div><h3>Monthly waste cost</h3><p>Estimated cost in LKR · current year</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1eb"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:'#89948a',fontSize:12}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#89948a',fontSize:12}}/><Tooltip formatter={value=>`LKR ${value}`}/><Bar dataKey="cost" fill="#78a982" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></section>
    <section className="panel"><div className="panel-heading"><div><h3>Why food gets wasted</h3><p>Based on your records</p></div></div>{reasons.length===0?<Empty icon={Leaf} title="No patterns yet" text="Record waste to see the most common reasons."/>:<div className="reason-list">{reasons.sort((a,b)=>b.count-a.count).map(item=><div className="reason-row" key={item.reason}><div><b>{item.reason}</b><small>{item.count} record(s)</small></div><div className="reason-track"><span style={{width:`${Math.max(8,item.count/Math.max(...reasons.map(x=>x.count))*100)}%`}}/></div></div>)}</div>}</section></div>
    <div className="bottom-note"><div className="note-icon"><Sprout size={19}/></div><div><b>Turn insights into action.</b><p>Try buying smaller quantities, storing food correctly, and planning meals around items expiring soon.</p></div></div>
  </>;
}

function Stat({icon:Icon,label,value,note,tone}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}
function Field({label,children}) { return <label className="field"><span>{label}</span>{children}</label>; }
function Modal({title,onClose,children}) { return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><div className="modal"><div className="modal-header"><h2>{title}</h2><button onClick={onClose}><X size={20}/></button></div>{children}</div></div>; }
function Empty({icon:Icon,title,text}) { return <div className="empty-state"><span><Icon size={23}/></span><b>{title}</b><p>{text}</p></div>; }
function categoryEmoji(category) {
  return ({Vegetables:'🥬',Fruits:'🍎',Dairy:'🥛','Meat & Fish':'🐟',Bakery:'🥖',Grains:'🌾',Drinks:'🧃',Other:'🥫'})[category] || '🥫';
}
function ExpiryBadge({date,quantity,min}) {
  const days = Math.ceil((new Date(date)-new Date(new Date().setHours(0,0,0,0)))/86400000);
  if (quantity !== undefined && quantity <= min) return <span className="status-badge status-low">Low stock</span>;
  if (days < 0) return <span className="status-badge status-expired">Expired</span>;
  if (days === 0) return <span className="status-badge status-today">Expires today</span>;
  if (days <= 7) return <span className="status-badge status-soon">{days} day{days===1?'':'s'} left</span>;
  return <span className="status-badge status-fresh">Fresh</span>;
}

export default App;
