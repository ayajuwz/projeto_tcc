document.getElementById('reset-password-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const novaSenha = document.getElementById('novaSenha').value;
    const confirmarNovaSenha = document.getElementById('confirmarNovaSenha').value;
    const backendUrl = 'http://localhost:5000'; 

    if (novaSenha !== confirmarNovaSenha) {
        return alert('As senhas não coincidem!');
    }

   
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (!token) {
        return alert('Token de redefinição inválido ou ausente.');
    }

    try {
        const response = await fetch(`${backendUrl}/reset-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ token, novaSenha })
        });

        const data = await response.json();

        if (response.ok) {
            alert(data.message);
            window.location.href = 'login.html'; 
            alert(data.message);
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Ocorreu um erro. Por favor, tente novamente mais tarde.');
    }
});