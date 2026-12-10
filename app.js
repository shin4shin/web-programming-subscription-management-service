let subscriptions = [];
let nextId = 1; 

function loadSubscriptions() {
  const savedData = localStorage.getItem("subscriptions");

  if (savedData !== null) {
    subscriptions = JSON.parse(savedData);
  }

  for (let i = 0; i < subscriptions.length; i++) {
    if (subscriptions[i].id >= nextId) {
      nextId = subscriptions[i].id + 1;
    }
  }
}

function saveSubscriptions() {
  localStorage.setItem(
    "subscriptions",
    JSON.stringify(subscriptions)
  );
}

function getSubscriptions() { 
  return subscriptions;
}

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

function calculateYearlyTotal() {
  return calculateMonthlyTotal() * 12;
}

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
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const paymentDate = new Date(subscription.date + "T00:00:00");

  if (subscription.cycle === "월") {
    paymentDate.setFullYear(today.getFullYear());
    paymentDate.setMonth(today.getMonth());

    if (paymentDate < today) {
      paymentDate.setMonth(paymentDate.getMonth() + 1);
    }
  } else if (subscription.cycle === "년") {
    paymentDate.setFullYear(today.getFullYear());

    if (paymentDate < today) {
      paymentDate.setFullYear(paymentDate.getFullYear() + 1);
    }
  }

  const difference = paymentDate.getTime() - today.getTime();
  return Math.round(difference / (1000 * 60 * 60 * 24));
}

function getNextPayment() {
  let nextSubscription = null;
  let minDays = Infinity;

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

function renderCategoryChart() {
  const chart = document.getElementById("chart");
  const totals = calculateCategoryTotals(); 
  const categories = ["영상", "음악", "기타"];

  chart.innerHTML = "";

  let max = 0;

  for (let i = 0; i < categories.length; i++) {
    const category = categories[i];

    if (totals[category] > max) {
      max = totals[category];
    }
  }

  for (let i = 0; i < categories.length; i++) {
    const category = categories[i];

    const row = document.createElement("div");
    const name = document.createElement("span");
    const barArea = document.createElement("div");
    const bar = document.createElement("div");
    const price = document.createElement("span");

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
    editBtn.addEventListener("click", function() {
      openEditPopup(sub.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "삭제";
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

function renderDashboard() {
  const monthTotal = document.getElementById("monthTotal");
  const yearTotal = document.getElementById("yearTotal");
  const nextPay = document.getElementById("nextPay");

  const monthly = calculateMonthlyTotal();
  const yearly = calculateYearlyTotal();
  const next = getNextPayment();

  monthTotal.textContent = "₩" + Math.round(monthly).toLocaleString();
  yearTotal.textContent = "₩" + Math.round(yearly).toLocaleString();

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
