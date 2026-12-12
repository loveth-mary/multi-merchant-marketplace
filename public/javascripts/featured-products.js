const featuredProducts = document.getElementById('featuredProducts');

const previousButton = document.getElementById('previousFeatured');
const nextButton = document.getElementById('nextFeatured');

// Scroll to previous products
previousButton?.addEventListener('click', () => {
    featuredProducts.scrollBy({
        left: -300,
        behavior: 'smooth'
    });
});

// Scroll to next products
nextButton?.addEventListener('click', () => {
    featuredProducts.scrollBy({
        left: 300,
        behavior: 'smooth'
    });
});