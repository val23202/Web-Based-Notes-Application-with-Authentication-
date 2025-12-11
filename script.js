const API = 'http://localhost:5000/api';
const $ = id => document.getElementById(id);

// Redirect if not logged in
if (location.pathname.includes('notes.html') && !localStorage.getItem('token')) {
  location = 'login.html';
}

// LOGOUT
if ($('logoutBtn')) {
  $('logoutBtn').onclick = () => {
    localStorage.removeItem('token');
    location = 'login.html';
  };
}

// ADD NOTE
if ($('addBtn')) {
  $('addBtn').onclick = async () => {
    const title = $('title').value.trim();
    const content = $('content').value.trim();
    const reminderDate = $('reminderDate')?.value || null;

    if (!title && !content) { alert('Add a title or content'); return; }

    if (reminderDate && new Date(reminderDate) < new Date()) {
      alert('Reminder must be set for a future date and time');
      return;
    }

    await fetch(API+'/notes',{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'Authorization':'Bearer '+localStorage.getItem('token')
      },
      body:JSON.stringify({ title, content, reminderDate })
    });

    $('title').value='';
    $('content').value='';
    if ($('reminderDate')) $('reminderDate').value='';
    loadNotes();
  };
}

// UPDATE NOTE
let editingId = null;
if ($('updateBtn')) {
  $('updateBtn').onclick = async () => {
    if (!editingId) return alert('No note selected');
    const title = $('title').value.trim();
    const content = $('content').value.trim();
    const reminderDate = $('reminderDate')?.value || null;

    if (reminderDate && new Date(reminderDate) < new Date()) {
      alert('Reminder must be set for a future date and time');
      return;
    }

    await fetch(API+'/notes/'+editingId,{
      method:'PUT',
      headers:{
        'Content-Type':'application/json',
        'Authorization':'Bearer '+localStorage.getItem('token')
      },
      body:JSON.stringify({ title, content, reminderDate })
    });

    editingId = null;
    $('updateBtn').style.display='none';
    $('addBtn').style.display='inline-block';
    $('title').value='';
    $('content').value='';
    if ($('reminderDate')) $('reminderDate').value='';
    loadNotes();
  };
}

// LOAD NOTES
async function loadNotes() {
  const res = await fetch(API+'/notes',{
    headers:{'Authorization':'Bearer '+localStorage.getItem('token')}
  });

  const out = $('notes');
  out.innerHTML='';

  if (!res.ok) { out.innerHTML='<div class="empty">Unable to load notes</div>'; return; }

  const data = await res.json();
  if (!data.length) { out.innerHTML='<div class="empty">No notes yet</div>'; return; }

  data.forEach(n=>{
    const div = document.createElement('div');
    div.className='note';
    div.innerHTML=`
      <div class="meta">
        <strong>${escapeHtml(n.title||'(no title)')}</strong>
        <div class="actions">
          <button class="small-btn" data-id="${n._id}" data-action="edit">Edit</button>
          <button class="small-btn danger" data-id="${n._id}" data-action="delete">Delete</button>
        </div>
      </div>
      <div class="body">
        ${escapeHtml(n.content||'')}
        ${n.reminderDate ? `<p class="reminder">⏰ Reminder: ${new Date(n.reminderDate).toLocaleString()}</p>` : ''}
      </div>
    `;
    out.appendChild(div);
  });

  out.querySelectorAll('button').forEach(btn=>{
    btn.onclick=()=>{
      const id=btn.dataset.id;
      const action=btn.dataset.action;
      if(action==='delete') deleteNote(id);
      if(action==='edit') startEdit(id);
    };
  });
}

// DELETE NOTE
async function deleteNote(id){
  if(!confirm('Delete this note?')) return;
  await fetch(API+'/notes/'+id,{
    method:'DELETE',
    headers:{'Authorization':'Bearer '+localStorage.getItem('token')}
  });
  loadNotes();
}

// EDIT NOTE
async function startEdit(id){
  const res=await fetch(API+'/notes',{
    headers:{'Authorization':'Bearer '+localStorage.getItem('token')}
  });
  const data=await res.json();
  const note=data.find(n=>n._id===id);
  if(!note) return;

  editingId=id;
  $('title').value=note.title||'';
  $('content').value=note.content||'';
  if($('reminderDate') && note.reminderDate) $('reminderDate').value=note.reminderDate.slice(0,16);

  $('addBtn').style.display='none';
  $('updateBtn').style.display='inline-block';
}

// REMINDER CHECK
function checkReminders(){
  fetch(API+'/notes/reminders/due',{
    headers:{'Authorization':'Bearer '+localStorage.getItem('token')}
  })
  .then(res=>res.json())
  .then(reminders=>{
    reminders.forEach(r=>{
      if(Notification.permission==='granted'){
        new Notification('Reminder',{body:r.title});
      }else{
        alert('⏰ Reminder: '+r.title);
      }
      // mark triggered
      fetch(API+'/notes/reminders/'+r._id,{method:'PUT',headers:{'Authorization':'Bearer '+localStorage.getItem('token')}});
    });
  });
}

// HELPERS
function escapeHtml(s){ return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// INIT
if(location.pathname.includes('notes.html')){
  if(Notification.permission!=='granted') Notification.requestPermission();
  loadNotes();
  setInterval(checkReminders,30000);
}
