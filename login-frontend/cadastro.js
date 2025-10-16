document.getElementById('cadastro-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome_completo = document.getElementById('nome_completo');
    const email = document.getElementById('email');
    const senha = document.getElementById('senha');
    const statusMessage = document.getElementById('status-message');
    
    const fields = [nome_completo, email, senha];
    let formIsValid = true;

    fields.forEach(field => {
        field.classList.remove('input-error'); 
        if (field.value.trim() === '') {
            field.classList.add('input-error'); 
            formIsValid = false;
        }
    });
    
    if (!formIsValid) {
        statusMessage.textContent = "Preencha todos os campos obrigatórios.";
        statusMessage.classList.remove('success');
        statusMessage.classList.add('error');
        return; 
    }
    
    statusMessage.textContent = "";
    statusMessage.classList.remove('error');

    try {
        const response = await fetch('http://localhost:5000/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nome_completo: nome_completo.value, email: email.value, senha: senha.value })
        });

        const data = await response.json();

        if (response.ok) {
            statusMessage.textContent = "Usuário cadastrado com sucesso!";
            statusMessage.classList.remove('error');
            statusMessage.classList.add('success');
            
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            statusMessage.textContent = data.message || "Erro ao tentar cadastrar. Tente novamente mais tarde.";
            statusMessage.classList.remove('success');
            statusMessage.classList.add('error');
        }
    } catch (error) {
        console.error('Erro de Conexão:', error);
        statusMessage.textContent = "Erro de conexão com o servidor. Tente novamente mais tarde.";
        statusMessage.classList.remove('success');
        statusMessage.classList.add('error');
    }
});