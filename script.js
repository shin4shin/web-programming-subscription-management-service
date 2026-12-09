const addPopup = document.getElementById("addPopup");
const deletePopup = document.getElementById("deletePopup");
const popupTitle = document.getElementById("popupTitle");

let selectedIndex = -1;
let editingId = -1; // 현재 수정중인 구독의 ID
let deletingId = -1; // 삭제할 구독의 ID

function openAddPopup() {
  selectedIndex = -1;
  editingId = -1; // editingId 추가
  popupTitle.textContent = "구독 등록";
  addPopup.classList.add("show");
}

// 함수 계산 추가
function openEditPopup(id) {
  const subs = getSubscriptions();

  // 전달 받은 ID와 같은 구독 배열 탐색
  for (let i = 0; i < subs.length; i++) {
    if (subs[i].id === id) {
      editingId = id;

      // 찾은 구독 데이터를 입력창으로
      nameInput.value = subs[i].name;
      priceInput.value = subs[i].price;
      dateInput.value = subs[i].date;
      categoryInput.value = subs[i].category;
      
      // 월간, 연간 버튼 선택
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
  if (deletingId !== -1) { // 삭제할 구독이 있는지 확인
    deleteSubscription(deletingId);  // 삭제 함수
    renderSubscriptionList(); // 목록 다시 그리기
    deletingId = -1; // 삭제 후 삭제 대상 ID 초기화해서 다음 삭제 대기
  }

  closeDeletePopup();
});

/*
const deleteBtns = document.querySelectorAll(".delete-btn");
for (let i = 0; i < deleteBtns.length; i++) {
  deleteBtns[i].addEventListener("click", () => {
    selectedIndex = i;
    openDeletePopup();
  });
}
 
const editBtns = document.querySelectorAll(".edit-btn");
for (let i = 0; i < editBtns.length; i++) {
  editBtns[i].addEventListener("click", () => {
    selectedIndex = i;
    openEditPopup();
  });
}
*/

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

  if (editingId == -1) { // selectedIndex를 editingId로 변경
    addSubscription(sub); // addSubscription() 함수 추가
  } else {
    updateSubscription(editingId, sub); // updateSubscription() 함수 추가
  }

  console.log("목록 갱신 시작");
  renderSubscriptionList(); // renderSubscriptionList() 함수 추가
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

function updateEmpty() {
  const items = document.querySelectorAll(".sub-item");
  if (items.length == 0) {
    emptyList.style.display = "block";
  } else {
    emptyList.style.display = "none";
  }
}

// updateEmpty(); 제거
renderSubscriptionList()