// 구독 데이터를 저장할 빈 배열
let subscriptions = [];
let nextId = 1; 

// 불러오기 함수
function loadSubscriptions() {
  // "subscriptions"라는 데이터 가져오기
  const savedData = localStorage.getItem("subscriptions");

  if (savedData !== null) {
    // localstorage에는 문자열로 데이터가 들어가는데, 이 json 문자열을 javascript 데이터로 변환
    subscriptions = JSON.parse(savedData);
  }

  // id 중복 방지, Id가 1,2,5 이렇게 있을 때 다음 생성되는 Id는 6
  for (let i = 0; i < subscriptions.length; i++) {
    if (subscriptions[i].id >= nextId) {
      nextId = subscriptions[i].id + 1;
    }
  }
}

// 저장 함수
function saveSubscriptions() {
  // localStorage에	sunbscriptions에 subscriptions 문자열 데이터 저장
  localStorage.setItem(
    "subscriptions",
    JSON.stringify(subscriptions) // javascript 배열을 json 문자열로 변환
  );
}

// 구독 전체 조회
function getSubscriptions() { 
  return subscriptions;
}

// 구독 추가
function addSubscription(data) {
  const subscription = {
    id: nextId++,
    name: data.name,
    price: data.price,
    cycle: data.cycle,
    date: data.date,
    category: data.category
  };

  subscriptions.push(subscription);
  saveSubscriptions();

  return subscription;
}

// 기존 구독 수정
function updateSubscription(id, data) {
  for (let i = 0; i < subscriptions.length; i++) {
    if (subscriptions[i].id === id) {
      subscriptions[i].name = data.name;
      subscriptions[i].price = data.price;
      subscriptions[i].cycle = data.cycle;
      subscriptions[i].date = data.date;
      subscriptions[i].category = data.category;

      saveSubscriptions();
      return true;
    }
  }

  return false;
}

// 구독 삭제
function deleteSubscription(id) {
  for (let i = 0; i < subscriptions.length; i++) {
    if (subscriptions[i].id === id) {
      subscriptions.splice(i, 1);

      saveSubscriptions();
      return true;
    }
  }

  return false;
}

// 월간 구독료 계산
function calculateMonthlyTotal() {
  let total = 0;

  for (let i = 0; i < subscriptions.length; i++) {
    if (subscriptions[i].cycle === "월") {
      total += subscriptions[i].price;
    } else if (subscriptions[i].cycle === "년") {
      total += subscriptions[i].price / 12;
    }
  }

  return total;
}

// 연간 구독료 계산
function calculateYearlyTotal() {
  return calculateMonthlyTotal() * 12;
}

// 카테고리별로 금액 저장
function calculateCategoryTotals() {
  const totals = {
    "영상": 0,
    "음악": 0,
    "기타": 0
  };

  for (let i = 0; i < subscriptions.length; i++) {
    const sub = subscriptions[i];
    let monthlyPrice = sub.price;

    if (sub.cycle === "년") {
      monthlyPrice = sub.price / 12;
    }

    if (sub.category === "영상") {
      totals["영상"] += monthlyPrice;
    } else if (sub.category === "음악") {
      totals["음악"] += monthlyPrice;
    } else if (sub.category === "기타") {
      totals["기타"] += monthlyPrice;
    }
  }

  return totals;
}

function getDaysUntilPayment(subscription) {
  const today = new Date(); // 현재 날짜와 시간을 가져옴
  today.setHours(0, 0, 0, 0); // 시간을 자정으로 맞춤

  // UTC 기준 자정이라 뒤에 "T00:00:00"를 붙힘
  // "T00:00:00"는 해당 날짜의 시간을 0시 0분 0초로 지정한다.
  const paymentDate = new Date(subscription.date + "T00:00:00");

  if (subscription.cycle === "월") {
    // today.getFullYear() 오늘 날짜에서 연도를 가져온다
    // paymentDate.setFullYear() 날짜를 지정한 날로 바꾼다
    paymentDate.setFullYear(today.getFullYear());
    // 오늘 날짜의 월을 가져와서 결제 예정일의 월에 넣는다
    paymentDate.setMonth(today.getMonth());

    if (paymentDate < today) { // 결제 예정일이 오늘보다 앞인 경우 
      paymentDate.setMonth(paymentDate.getMonth() + 1); // 결제 예정일을 한달 뒤로 변경
    }
  } else if (subscription.cycle === "년") {
    paymentDate.setFullYear(today.getFullYear());

    if (paymentDate < today) {
      paymentDate.setFullYear(paymentDate.getFullYear() + 1);
    }
  }

  // 남은 시간
  const difference = paymentDate.getTime() - today.getTime();
  return Math.round(difference / (1000 * 60 * 60 * 24));
}

// 다음 결제일 찾아 반환
function getNextPayment() {
  let nextSubscription = null;
  let minDays = Infinity; // 처음 남은 일수가 첫번째 구독의 남은 일수보다 무조건 크게 하기 위해

  for (let i = 0; i < subscriptions.length; i++) {
    const untilDays = getDaysUntilPayment(subscriptions[i]);

    if (untilDays < minDays) {
      minDays = untilDays;
      nextSubscription = subscriptions[i];
    }
  }

  if (nextSubscription === null) {
    return null;
  }

  return {
    subscription: nextSubscription,
    days: minDays
  };
}

// 카테고리별 그래프 생성
function renderCategoryChart() {
  const chart = document.getElementById("chart"); // html에서 id가 chart인 요소를 가져옴
  const totals = calculateCategoryTotals(); 
  const categories = ["영상", "음악", "기타"];

  chart.innerHTML = ""; // 기존 그래프 비우기

  let max = 0;

  for (let i = 0; i < categories.length; i++) {
    const category = categories[i];

    if (totals[category] > max) {
      max = totals[category];
    }
  }

  for (let i = 0; i < categories.length; i++) {
    const category = categories[i];

    const row = document.createElement("div"); // 한 카테고리 전체 행
    const name = document.createElement("span"); // 카테고리 이름
    const barArea = document.createElement("div"); // 막대 표기 공간
    const bar = document.createElement("div"); // 막대
    const price = document.createElement("span"); // 지출 금액

    name.textContent = category;
    price.textContent = totals[category].toLocaleString() + "원";

    row.style.display = "flex";
    row.style.alignItems = "center";
    row.style.gap = "10px";
    row.style.marginBottom = "15px";

    name.style.width = "40px";
    price.style.width = "90px";
    price.style.textAlign = "right";

    barArea.style.flex = "1";
    barArea.style.backgroundColor = "#eeeeee";

    bar.style.height = "20px";
    bar.style.backgroundColor = "#4a90e2";

    if (max > 0) {
      // 가장 큰 막대를 100으로 잡고, 나머지를 값에 맞게 하기 위해
      bar.style.width = (totals[category] / max * 100) + "%";
    } else {
      bar.style.width = "0%";
    }

    barArea.appendChild(bar);
    row.appendChild(name);
    row.appendChild(barArea);
    row.appendChild(price);
    chart.appendChild(row);
  }
}

function renderSubscriptionList() {
  const subList = document.getElementById("subList");
  const emptyList = document.getElementById("emptyList");

  subList.innerHTML = "";

  for (let i = 0; i < subscriptions.length; i++) {
    const sub = subscriptions[i];

    const item = document.createElement("div");
    item.className = "sub-item";

    const dday = document.createElement("span");
    dday.className = "dday";
    dday.textContent = "D-" + getDaysUntilPayment(sub);

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = sub.name;

    const category = document.createElement("span");
    category.className = "category";
    category.textContent = sub.category;

    const price = document.createElement("span");
    price.className = "price";
    price.textContent = "₩" + sub.price.toLocaleString() + "/" + sub.cycle;

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "수정";
    editBtn.addEventListener("click", function() { // openEditPopup()으로 전달
      openEditPopup(sub.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "삭제";
    // 삭제 버튼 클릭 시 해당 구독 ID 전달
    deleteBtn.addEventListener("click", function() {
      openDeletePopup(sub.id);
    });

    item.appendChild(dday);
    item.appendChild(name);
    item.appendChild(category);
    item.appendChild(price);
    item.appendChild(editBtn);
    item.appendChild(deleteBtn);

    subList.appendChild(item);
  }

  if (subscriptions.length === 0) {
    emptyList.style.display = "block";
  } else {
    emptyList.style.display = "none";
  }

  filterList();
  renderDashboard();
  renderCategoryChart();
}

// 월간 연간 지출, 다음 결제일 화면 연결
function renderDashboard() {
  const monthTotal = document.getElementById("monthTotal");
  const yearTotal = document.getElementById("yearTotal");
  const nextPay = document.getElementById("nextPay");

  const monthly = calculateMonthlyTotal();
  const yearly = calculateYearlyTotal();
  const next = getNextPayment();

  monthTotal.textContent = "₩" + Math.round(monthly).toLocaleString();
  yearTotal.textContent = "₩" + Math.round(yearly).toLocaleString();

  // 다음 결제 정보 출력
  if (next === null) {
    nextPay.textContent = "예정 없음";
  } else {
    nextPay.textContent = next.subscription.name + " D-" + next.days;
  }

  if (subscriptions.length === 0) {
    emptyList.style.display = "block";
  } else {
    emptyList.style.display = "none";
  }
}


loadSubscriptions();
