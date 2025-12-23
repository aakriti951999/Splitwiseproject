# Test script to verify balance functionality

$BASE = "http://localhost:5000/api"

Write-Host "🔧 Starting balance test...`n" -ForegroundColor Cyan

# Step 1: Create users
Write-Host "1️⃣ Creating users..." -ForegroundColor Yellow

$user1Response = Invoke-WebRequest -Uri "$BASE/users" -Method POST `
  -Body (@{name="Alice"; email="alice@test.com"} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing
$user1 = $user1Response.Content | ConvertFrom-Json
$user1Id = $user1.data._id
Write-Host "✅ Created user 1: $user1Id`n"

$user2Response = Invoke-WebRequest -Uri "$BASE/users" -Method POST `
  -Body (@{name="Bob"; email="bob@test.com"} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing
$user2 = $user2Response.Content | ConvertFrom-Json
$user2Id = $user2.data._id
Write-Host "✅ Created user 2: $user2Id`n"

$user3Response = Invoke-WebRequest -Uri "$BASE/users" -Method POST `
  -Body (@{name="Charlie"; email="charlie@test.com"} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing
$user3 = $user3Response.Content | ConvertFrom-Json
$user3Id = $user3.data._id
Write-Host "✅ Created user 3: $user3Id`n"

# Step 2: Create group
Write-Host "2️⃣ Creating group..." -ForegroundColor Yellow

$groupResponse = Invoke-WebRequest -Uri "$BASE/groups" -Method POST `
  -Body (@{name="Lunch"; createdBy=$user1Id} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing
$group = $groupResponse.Content | ConvertFrom-Json
$groupId = $group.data._id
Write-Host "✅ Created group: $groupId`n"

# Step 3: Add members
Write-Host "3️⃣ Adding members to group..." -ForegroundColor Yellow

Invoke-WebRequest -Uri "$BASE/groups/$groupId/members" -Method POST `
  -Body (@{groupId=$groupId; userId=$user2Id} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing | Out-Null

Invoke-WebRequest -Uri "$BASE/groups/$groupId/members" -Method POST `
  -Body (@{groupId=$groupId; userId=$user3Id} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing | Out-Null

Write-Host "✅ Added members`n"

# Step 4: Create expense
Write-Host "4️⃣ Creating expense..." -ForegroundColor Yellow

$expenseBody = @{
    groupId=$groupId
    paidBy=$user1Id
    amount=300
    description="Lunch"
    splitType="EQUAL"
    splitData=@{memberIds=@($user1Id, $user2Id, $user3Id)}
} | ConvertTo-Json

$expenseResponse = Invoke-WebRequest -Uri "$BASE/groups/$groupId/expenses" -Method POST `
  -Body $expenseBody `
  -ContentType "application/json" -UseBasicParsing
  
Write-Host "✅ Created expense`n"

# Step 5: Get balances for user 2
Write-Host "5️⃣ Getting balances for user 2..." -ForegroundColor Yellow

$balancesResponse2 = Invoke-WebRequest -Uri "$BASE/users/$user2Id/balances" -Method GET `
  -UseBasicParsing
$balances2 = $balancesResponse2.Content | ConvertFrom-Json

Write-Host "📊 User 2 balances:" -ForegroundColor Green
$balances2.data | ConvertTo-Json | Write-Host
Write-Host ""

# Step 6: Get balances for user 1
Write-Host "6️⃣ Getting balances for user 1..." -ForegroundColor Yellow

$balancesResponse1 = Invoke-WebRequest -Uri "$BASE/users/$user1Id/balances" -Method GET `
  -UseBasicParsing
$balances1 = $balancesResponse1.Content | ConvertFrom-Json

Write-Host "📊 User 1 balances:" -ForegroundColor Green
$balances1.data | ConvertTo-Json | Write-Host
Write-Host ""

Write-Host "✅ Test complete!" -ForegroundColor Green
