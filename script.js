function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

let editingRow = null;

document.getElementById("regForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const first = document.getElementById("first").value.trim();
  const last = document.getElementById("last").value.trim();
  const email = document.getElementById("email").value.trim();
  const prog = document.getElementById("prog").value.trim();
  const year = document.querySelector("input[name='year']:checked");
  const interests = document.getElementById("interests").value.trim();

  let photo = document.getElementById("photoUrl").value.trim();
  const photoFile = document.getElementById("photoFile").files[0];
  if (photoFile) photo = URL.createObjectURL(photoFile);

  let valid = true;
  if (!first) { document.getElementById("err-first").textContent="First name required"; valid=false; } else { document.getElementById("err-first").textContent=""; }
  if (!last) { document.getElementById("err-last").textContent="Last name required"; valid=false; } else { document.getElementById("err-last").textContent=""; }
  if (!validateEmail(email)) { document.getElementById("err-email").textContent="Enter a valid email"; valid=false; } else { document.getElementById("err-email").textContent=""; }
  if (!prog) { document.getElementById("err-prog").textContent="Programme required"; valid=false; } else { document.getElementById("err-prog").textContent=""; }
  if (!year) { document.getElementById("err-year").textContent="Select a year"; valid=false; } else { document.getElementById("err-year").textContent=""; }

  if (!valid) { document.getElementById("live").textContent="Fix errors before submitting."; return; } else { document.getElementById("live").textContent=""; }

  const data = { first, last, email, prog, year: year.value, interests: interests ? interests.split(",") : [], photo };

  if (editingRow) { updateEntry(data, editingRow); editingRow=null; } else { addEntry(data); }

  this.reset();
  document.getElementById("photoFile").value = "";
});

// Add entry
function addEntry(data) {
  const interestsText = data.interests.length ? data.interests.join(", ") : "";

  const card = document.createElement("div");
  card.className="card-person";
  card.innerHTML=`
    ${data.photo?`<img src="${data.photo}" alt="">`:''}
    <div>
      <h3>${data.first} ${data.last}</h3>
      <p><span class="badge">${data.prog}</span> <span class="badge">Year ${data.year}</span></p>
      ${interestsText?`<p>${interestsText}</p>`:''}
      <div class="actions">
        <button class="edit-btn">Edit</button>
        <button class="remove-btn">Remove</button>
      </div>
    </div>
  `;
  document.getElementById("cards").prepend(card);

  const photoText = data.photo?"Provided":"";
  const tr = document.createElement("tr");
  tr.innerHTML=`
    <td>${data.first} ${data.last}</td>
    <td>${data.email}</td>
    <td>${data.prog}</td>
    <td>${data.year}</td>
    <td>${interestsText}</td>
    <td>${photoText}</td>
    <td>
      <button class="edit-btn">Edit</button>
      <button class="remove-btn">Remove</button>
    </td>
  `;
  document.querySelector("#summary tbody").prepend(tr);

  card.querySelector(".edit-btn").addEventListener("click",()=>loadForEdit(tr,card));
  tr.querySelector(".edit-btn").addEventListener("click",()=>loadForEdit(tr,card));

  card.querySelector(".remove-btn").addEventListener("click",()=>{card.remove();tr.remove();});
  tr.querySelector(".remove-btn").addEventListener("click",()=>{card.remove();tr.remove();});
}

// Load edit
function loadForEdit(tr, card) {
  document.getElementById("first").value = tr.children[0].textContent.split(" ")[0];
  document.getElementById("last").value = tr.children[0].textContent.split(" ")[1];
  document.getElementById("email").value = tr.children[1].textContent;
  document.getElementById("prog").value = tr.children[2].textContent;
  document.querySelector(`input[name="year"][value="${tr.children[3].textContent}"]`).checked = true;
  document.getElementById("interests").value = tr.children[4].textContent;
  document.getElementById("photoUrl").value = card.querySelector("img") ? card.querySelector("img").src : "";
  document.getElementById("photoFile").value = "";
  editingRow = {tr, card};
}

// Update entry
function updateEntry(data, refs) {
  const {tr, card} = refs;
  const interestsText = data.interests.length ? data.interests.join(",") : "";

  if(data.photo){
    if(card.querySelector("img")) card.querySelector("img").src = data.photo;
    else card.insertAdjacentHTML('afterbegin',`<img src="${data.photo}" alt="">`);
  } else if(card.querySelector("img")) card.querySelector("img").remove();

  card.querySelector("h3").textContent=`${data.first} ${data.last}`;
  card.querySelector("p").innerHTML=`<span class="badge">${data.prog}</span> <span class="badge">Year ${data.year}</span>`;
  const p2 = card.querySelectorAll("p")[1];
  if(interestsText){
    if(p2) p2.textContent=interestsText;
    else card.querySelector("div").insertAdjacentHTML('beforeend',`<p>${interestsText}</p>`);
  } else if(p2) p2.remove();

  tr.children[0].textContent=`${data.first} ${data.last}`;
  tr.children[1].textContent=data.email;
  tr.children[2].textContent=data.prog;
  tr.children[3].textContent=data.year;
  tr.children[4].textContent=interestsText;
  tr.children[5].textContent=data.photo?"Provided":"";
}

// Search
document.getElementById("search").addEventListener("keyup",function(){
  const query=this.value.toLowerCase();
  document.querySelectorAll("#cards .card-person").forEach(card=>{
    card.style.display=card.textContent.toLowerCase().includes(query)?"flex":"none";
  });
  document.querySelectorAll("#summary tbody tr").forEach(row=>{
    row.style.display=row.textContent.toLowerCase().includes(query)?"":"none";
  });
});

// Table dropdown
document.getElementById("toggleTable").addEventListener("click",function(){
  const table=document.getElementById("summary");
  table.classList.toggle("show");
  this.textContent=table.classList.contains("show")?"▲ Hide Students":"▼ Show Students";
});
