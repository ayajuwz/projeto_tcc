document.querySelectorAll('.payment-button').forEach(button => {
    button.addEventListener('click', () => {
        
        document.querySelectorAll('.payment-button').forEach(btn => btn.classList.remove('active'));
        
 
        button.classList.add('active');

       
        document.querySelectorAll('.payment-fields').forEach(fields => fields.style.display = 'none');
        
       
        const method = button.dataset.method;
        document.getElementById(`${method}-fields`).style.display = 'block';
    });
});


document.getElementById('payment-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    
    window.location.href = 'compra_sucesso.html';
});