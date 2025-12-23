/**
 * Test script to verify balance functionality
 */

const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function test() {
  try {
    console.log('🔧 Starting balance test...\n');

    // Step 1: Create users
    console.log('1️⃣ Creating users...');
    const user1 = await axios.post(`${API_BASE}/users`, {
      name: 'Alice',
      email: 'alice@example.com'
    });
    const user1Id = user1.data.data._id;
    console.log(`✅ Created user 1: ${user1Id}\n`);

    const user2 = await axios.post(`${API_BASE}/users`, {
      name: 'Bob',
      email: 'bob@example.com'
    });
    const user2Id = user2.data.data._id;
    console.log(`✅ Created user 2: ${user2Id}\n`);

    const user3 = await axios.post(`${API_BASE}/users`, {
      name: 'Charlie',
      email: 'charlie@example.com'
    });
    const user3Id = user3.data.data._id;
    console.log(`✅ Created user 3: ${user3Id}\n`);

    // Step 2: Create group
    console.log('2️⃣ Creating group...');
    const group = await axios.post(`${API_BASE}/groups`, {
      name: 'Lunch',
      createdBy: user1Id
    });
    const groupId = group.data.data._id;
    console.log(`✅ Created group: ${groupId}\n`);

    // Step 3: Add members to group
    console.log('3️⃣ Adding members to group...');
    await axios.post(`${API_BASE}/groups/${groupId}/members`, {
      groupId,
      userId: user2Id
    });
    await axios.post(`${API_BASE}/groups/${groupId}/members`, {
      groupId,
      userId: user3Id
    });
    console.log(`✅ Added members\n`);

    // Step 4: Create expense (user1 paid 300, split equally among 3)
    console.log('4️⃣ Creating expense...');
    const expense = await axios.post(`${API_BASE}/groups/${groupId}/expenses`, {
      groupId,
      paidBy: user1Id,
      amount: 300,
      description: 'Lunch',
      splitType: 'EQUAL',
      splitData: {
        memberIds: [user1Id, user2Id, user3Id]
      }
    });
    console.log(`✅ Created expense\n`);

    // Step 5: Get balances for user 2 (should owe 100 to user 1)
    console.log('5️⃣ Getting balances for user 2...');
    const balances2 = await axios.get(`${API_BASE}/users/${user2Id}/balances`);
    console.log(`📊 User 2 balances:`, JSON.stringify(balances2.data.data, null, 2));
    console.log();

    // Step 6: Get balances for user 1 (should be owed 100 each from user 2 and 3)
    console.log('6️⃣ Getting balances for user 1...');
    const balances1 = await axios.get(`${API_BASE}/users/${user1Id}/balances`);
    console.log(`📊 User 1 balances:`, JSON.stringify(balances1.data.data, null, 2));
    console.log();

    console.log('✅ Test complete!');
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

test();
