# Simple test script

$BASE = "http://localhost:5000/api"

Write-Host "Starting test..." -ForegroundColor Cyan

# Create user 1
$user1 = (Invoke-WebRequest -Uri "$BASE/users" -Method POST `
  -Body (@{name="Alice"; email="alice@test.com"} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing).Content | ConvertFrom-Json
$user1Id = $user1.data._id
Write-Host "Created user 1: $user1Id"

# Create user 2
$user2 = (Invoke-WebRequest -Uri "$BASE/users" -Method POST `
  -Body (@{name="Bob"; email="bob@test.com"} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing).Content | ConvertFrom-Json
$user2Id = $user2.data._id
Write-Host "Created user 2: $user2Id"

# Create user 3
$user3 = (Invoke-WebRequest -Uri "$BASE/users" -Method POST `
  -Body (@{name="Charlie"; email="charlie@test.com"} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing).Content | ConvertFrom-Json
$user3Id = $user3.data._id
Write-Host "Created user 3: $user3Id"

# Create group
$group = (Invoke-WebRequest -Uri "$BASE/groups" -Method POST `
  -Body (@{name="Lunch"; createdBy=$user1Id} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing).Content | ConvertFrom-Json
$groupId = $group.data._id
Write-Host "Created group: $groupId"

# Add members
Invoke-WebRequest -Uri "$BASE/groups/$groupId/members" -Method POST `
  -Body (@{groupId=$groupId; userId=$user2Id} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing | Out-Null

Invoke-WebRequest -Uri "$BASE/groups/$groupId/members" -Method POST `
  -Body (@{groupId=$groupId; userId=$user3Id} | ConvertTo-Json) `
  -ContentType "application/json" -UseBasicParsing | Out-Null

Write-Host "Added members"

# Create expense
$expenseBody = @{
    groupId=$groupId
    paidBy=$user1Id
    amount=300
    description="Lunch"
    splitType="EQUAL"
    splitData=@{memberIds=@($user1Id, $user2Id, $user3Id)}
} | ConvertTo-Json

Invoke-WebRequest -Uri "$BASE/groups/$groupId/expenses" -Method POST `
  -Body $expenseBody `
  -ContentType "application/json" -UseBasicParsing | Out-Null

Write-Host "Created expense"

# Get balances for user 2
$balances2 = (Invoke-WebRequest -Uri "$BASE/users/$user2Id/balances" -Method GET `
  -UseBasicParsing).Content | ConvertFrom-Json

Write-Host "`nUser 2 balances:"
$balances2.data | ConvertTo-Json | Write-Host

# Get balances for user 1
$balances1 = (Invoke-WebRequest -Uri "$BASE/users/$user1Id/balances" -Method GET `
  -UseBasicParsing).Content | ConvertFrom-Json

Write-Host "`nUser 1 balances:"
$balances1.data | ConvertTo-Json | Write-Host

Write-Host "`nTest complete!"
