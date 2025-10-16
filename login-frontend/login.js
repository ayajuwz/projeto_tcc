document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const statusMessage = document.getElementById('status-message');

    try {
        const response = await fetch('http://localhost:5000/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, senha })
        });

        const data = await response.json();

        if (response.ok) {
            statusMessage.textContent = "Login bem-sucedido!";
            statusMessage.classList.remove('error');
            statusMessage.classList.add('success');

            setTimeout(() => {
                window.location.href = 'home.html';
            }, 1500);

        } else {
            statusMessage.textContent = data.message || "E-mail ou senha inválidos. Tente novamente."; 
            statusMessage.classList.remove('success');
            statusMessage.classList.add('error');
        }
    } catch (error) {
        console.error('Erro:', error);
        statusMessage.textContent = "Erro de conexão com o servidor. Tente novamente mais tarde.";
        statusMessage.classList.remove('success');
        statusMessage.classList.add('error');
    }
});