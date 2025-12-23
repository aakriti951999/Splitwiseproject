/**
 * Test script to verify balance functionality
 */

const http = require('http');

const API_BASE = 'http://localhost:5000/api';

function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function test() {
  try {
    console.log('🔧 Starting balance test...\n');

    // Step 1: Create users
    console.log('1️⃣ Creating users...');
    const user1Data = await makeRequest('POST', '/users', {
      name: 'Alice',
      email: 'alice@example.com'
    });
    const user1Id = user1Data.data._id;
    console.log(`✅ Created user 1: ${user1Id}\n`);

    const user2Data = await makeRequest('POST', '/users', {
      name: 'Bob',
      email: 'bob@example.com'
    });
    const user2Id = user2Data.data._id;
    console.log(`✅ Created user 2: ${user2Id}\n`);

    const user3Data = await makeRequest('POST', '/users', {
      name: 'Charlie',
      email: 'charlie@example.com'
    });
    const user3Id = user3Data.data._id;
    console.log(`✅ Created user 3: ${user3Id}\n`);

    // Step 2: Create group
    console.log('2️⃣ Creating group...');
    const groupData = await makeRequest('POST', '/groups', {
      name: 'Lunch',
      createdBy: user1Id
    });
    const groupId = groupData.data._id;
    console.log(`✅ Created group: ${groupId}\n`);

    // Step 3: Add members to group
    console.log('3️⃣ Adding members to group...');
    await makeRequest('POST', `/groups/${groupId}/members`, {
      groupId,
      userId: user2Id
    });
    await makeRequest('POST', `/groups/${groupId}/members`, {
      groupId,
      userId: user3Id
    });
    console.log(`✅ Added members\n`);

    // Step 4: Create expense (user1 paid 300, split equally among 3)
    console.log('4️⃣ Creating expense...');
    await makeRequest('POST', `/groups/${groupId}/expenses`, {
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
    const balances2 = await makeRequest('GET', `/users/${user2Id}/balances`);
    console.log(`📊 User 2 balances:`, JSON.stringify(balances2.data, null, 2));
    console.log();

    // Step 6: Get balances for user 1 (should be owed 100 each from user 2 and 3)
    console.log('6️⃣ Getting balances for user 1...');
    const balances1 = await makeRequest('GET', `/users/${user1Id}/balances`);
    console.log(`📊 User 1 balances:`, JSON.stringify(balances1.data, null, 2));
    console.log();

    console.log('✅ Test complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

test();
