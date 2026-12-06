// 구독 데이터를 저장할 빈 배열
let subscriptions = [];
let nextId = 1; 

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

  return subscription;
}

// 기존 구독 수정
function updateSubscription(id, data) { 
  const subscription = subscriptions.find(sub => sub.id === id);

  if (!subscription) {
    return false;
  }

  subscription.name = data.name;
  subscription.price = data.price;
  subscription.cycle = data.cycle;
  subscription.date = data.date;
  subscription.category = data.category;

  return true;
}

// 구독 삭제
function deleteSubscription(id) { 
  const index = subscriptions.findIndex(sub => sub.id === id);

  if (index === -1) {
    return false;
  }

  subscriptions.splice(index, 1);
  return true;
}
