
function sum_to_n_a(n: number): number {
    if (n <= 0) return 0;
    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
}

function sum_to_n_b(n: number): number {
    if (n <= 0) return 0;
    return Array.from({ length: n }, (_, i) => i + 1).reduce((sum, num) => sum + num, 0);
}

function sum_to_n_c(n: number): number {
    if (n <= 0) {
        return 0;
    }
    return n + sum_to_n_c(n - 1);
}

// Example usage and tests
console.log("Testing sum_to_n functions:");
console.log("\n=== Basic Cases ===");
console.log(`sum_to_n_a(5) = ${sum_to_n_a(5)}`); // Expected: 15
console.log(`sum_to_n_b(5) = ${sum_to_n_b(5)}`); // Expected: 15
console.log(`sum_to_n_c(5) = ${sum_to_n_c(5)}`); // Expected: 15

console.log(`sum_to_n_a(10) = ${sum_to_n_a(10)}`); // Expected: 55
console.log(`sum_to_n_b(10) = ${sum_to_n_b(10)}`); // Expected: 55
console.log(`sum_to_n_c(10) = ${sum_to_n_c(10)}`); // Expected: 55

console.log("\n=== Edge Cases ===");
// Test with 1 (smallest positive number)
console.log(`sum_to_n_a(1) = ${sum_to_n_a(1)}`); // Expected: 1
console.log(`sum_to_n_b(1) = ${sum_to_n_b(1)}`); // Expected: 1
console.log(`sum_to_n_c(1) = ${sum_to_n_c(1)}`); // Expected: 1

// Test with 0
console.log(`sum_to_n_a(0) = ${sum_to_n_a(0)}`); // Expected: 0
console.log(`sum_to_n_b(0) = ${sum_to_n_b(0)}`); // Expected: 0
console.log(`sum_to_n_c(0) = ${sum_to_n_c(0)}`); // Expected: 0

// Test with negative numbers
console.log(`sum_to_n_a(-5) = ${sum_to_n_a(-5)}`); // Expected: 0
console.log(`sum_to_n_b(-5) = ${sum_to_n_b(-5)}`); // Expected: 0
console.log(`sum_to_n_c(-5) = ${sum_to_n_c(-5)}`); // Expected: 0

console.log(`sum_to_n_a(-1) = ${sum_to_n_a(-1)}`); // Expected: 0
console.log(`sum_to_n_b(-1) = ${sum_to_n_b(-1)}`); // Expected: 0
console.log(`sum_to_n_c(-1) = ${sum_to_n_c(-1)}`); // Expected: 0

// Test with larger numbers
console.log(`sum_to_n_a(100) = ${sum_to_n_a(100)}`); // Expected: 5050
console.log(`sum_to_n_b(100) = ${sum_to_n_b(100)}`); // Expected: 5050
console.log(`sum_to_n_c(100) = ${sum_to_n_c(100)}`); // Expected: 5050

console.log(`sum_to_n_a(1000) = ${sum_to_n_a(1000)}`); // Expected: 500500
console.log(`sum_to_n_b(1000) = ${sum_to_n_b(1000)}`); // Expected: 500500
console.log(`sum_to_n_c(1000) = ${sum_to_n_c(1000)}`); // Expected: 500500


