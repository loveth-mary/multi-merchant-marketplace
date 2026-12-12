const accountSelection = document.getElementById('accountSelection');
const customerForm = document.getElementById('customerForm');
const merchantForm = document.getElementById('merchantForm');

const customerOption = document.getElementById('customerOption');
const merchantOption = document.getElementById('merchantOption');

// Show Customer Registration
customerOption.addEventListener('click', () => {
    accountSelection.style.display = 'none';
    customerForm.classList.add('active');
});

// Show Merchant Registration
merchantOption.addEventListener('click', () => {
    accountSelection.style.display = 'none';
    merchantForm.classList.add('active');
});

// Return to Account Selection
document.querySelectorAll('.backButton').forEach(button => {
    button.addEventListener('click', () => {
        customerForm.classList.remove('active');
        merchantForm.classList.remove('active');
        accountSelection.style.display = 'block';
    });
});