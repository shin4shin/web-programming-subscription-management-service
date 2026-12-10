const addPopup = document.getElementById("addPopup");
const deletePopup = document.getElementById("deletePopup");
const popupTitle = document.getElementById("popupTitle");

let editingId = -1;
let deletingId = -1;

function openAddPopup() {
  editingId = -1;
  popupTitle.textContent = "구독 등록";
  addPopup.classList.add("show");
}

function openEditPopup(id) {
  const subs = getSubscriptions();

  for (let i = 0; i < subs.length; i++) {
    if (subs[i].id === id) {
      editingId = id;

      nameInput.value = subs[i].name;
      priceInput.value = subs[i].price;
      dateInput.value = subs[i].date;
      categoryInput.value = subs[i].category;
      
      if (subs[i].cycle === "월") {
        cycleMonth.checked = true;
      } else {
        cycleYear.checked = true;
      }

      popupTitle.textContent = "구독 수정";
      clearErrors();
      addPopup.classList.add("show");
      return;
    }
  }
}

function closeAddPopup() {
  addPopup.classList.remove("show");
  clearInputs();
  clearErrors();
}

function openDeletePopup(id) {
  deletingId = id;
  deletePopup.classList.add("show");
}

function closeDeletePopup() {
  deletePopup.classList.remove("show");
}

document.getElementById("openAddBtn").addEventListener("click", openAddPopup);
document.getElementById("cancelAddBtn").addEventListener("click", closeAddPopup);

document.getElementById("cancelDeleteBtn").addEventListener("click", closeDeletePopup);
document.getElementById("confirmDeleteBtn").addEventListener("click", function() {
  if (deletingId !== -1) {
    deleteSubscription(deletingId);
    renderSubscriptionList();
    deletingId = -1;
  }

  closeDeletePopup();
});

const nameInput = document.getElementById("nameInput");
const priceInput = document.getElementById("priceInput");
const cycleMonth = document.getElementById("cycleMonth");
const cycleYear = document.getElementById("cycleYear");
const dateInput = document.getElementById("dateInput");
const categoryInput = document.getElementById("categoryInput");

const nameError = document.getElementById("nameError");
const priceError = document.getElementById("priceError");
const dateError = document.getElementById("dateError");
const categoryError = document.getElementById("categoryError");

function clearErrors() {
  nameError.textContent = "";
  priceError.textContent = "";
  dateError.textContent = "";
  categoryError.textContent = "";
}

function clearInputs() {
  nameInput.value = "";
  priceInput.value = "";
  dateInput.value = "";
  categoryInput.value = "";
  cycleMonth.checked = true;
}

function checkInput() {
  clearErrors();
  let ok = true;

  if (nameInput.value.trim() == "") {
    nameError.textContent = "서비스명을 입력해 주세요";
    ok = false;
  }

  if (priceInput.value.trim() == "") {
    priceError.textContent = "요금을 입력해 주세요";
    ok = false;
  } else if (isNaN(priceInput.value) || Number(priceInput.value) <= 0) {
    priceError.textContent = "숫자만 입력해 주세요";
    ok = false;
  }

  if (dateInput.value == "") {
    dateError.textContent = "결제일을 선택해 주세요";
    ok = false;
  }

  if (categoryInput.value == "") {
    categoryError.textContent = "카테고리를 선택해 주세요";
    ok = false;
  }

  return ok;
}

function saveSub() {
  if (checkInput() == false) {
    return;
  }

  let cycle = "월";
  if (cycleYear.checked) {
    cycle = "년";
  }

  const sub = {
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    cycle: cycle,
    date: dateInput.value,
    category: categoryInput.value
  };

  if (editingId == -1) {
    addSubscription(sub);
  } else {
    updateSubscription(editingId, sub);
  }

  console.log("목록 갱신 시작");
  renderSubscriptionList();
  console.log("목록 갱신 완료");
  closeAddPopup();
}

document.getElementById("saveAddBtn").addEventListener("click", saveSub);

const filterBtns = document.querySelectorAll(".filter-btn");
let nowCategory = "전체";

function filterList() {
  const items = document.querySelectorAll(".sub-item");

  for (let i = 0; i < items.length; i++) {
    const category = items[i].querySelector(".category").textContent;

    if (nowCategory == "전체" || category == nowCategory) {
      items[i].style.display = "flex";
    } else {
      items[i].style.display = "none";
    }
  }
}

for (let i = 0; i < filterBtns.length; i++) {
  filterBtns[i].addEventListener("click", () => {
    nowCategory = filterBtns[i].textContent;

    document.querySelector(".filter-btn.active").classList.remove("active");
    filterBtns[i].classList.add("active");

    filterList();
  });
}

const emptyList = document.getElementById("emptyList");

renderSubscriptionList()