const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('./db');
const cors = require('cors');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());


app.post('/register', async (req, res) => {
    const { nome_completo, email, senha } = req.body;

    if (!nome_completo || !email || !senha) {
        return res.status(400).json({ message: 'Todos os campos são obrigatórios.' });
    }

    try {
   
        const hashedPassword = await bcrypt.hash(senha, 10);
        
        const [result] = await db.query(
            'INSERT INTO usuarios (nome_completo, email, senha) VALUES (?, ?, ?)',
            [nome_completo, email, hashedPassword]
        );
        
        res.status(201).json({ message: 'Usuário cadastrado com sucesso!', userId: result.insertId });
    } catch (error) {
        
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Este e-mail já está em uso.' });
        }
        console.error('Erro ao cadastrar usuário:', error);
        res.status(500).json({ message: 'Erro no servidor.' });
    }
});


app.post('/login', async (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({ message: 'E-mail e senha são obrigatórios.' });
    }

    try {
        const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        
       
        if (rows.length === 0) {
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }
        
        const usuario = rows[0];


        const isMatch = await bcrypt.compare(senha, usuario.senha);
        
        if (!isMatch) {
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }
        

        res.status(200).json({ message: 'Login bem-sucedido!', user: { id: usuario.id, email: usuario.email, nome_completo: usuario.nome_completo } });

    } catch (error) {
        console.error('Erro ao fazer login:', error);
        res.status(500).json({ message: 'Erro no servidor.' });
    }
});

app.post('/forgot-password', async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: 'E-mail é obrigatório.' });
    }

    try {
        const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);

        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Se o e-mail estiver cadastrado, um link de redefinição será enviado.' });
        }

        const usuario = rows[0];
        
      
        const crypto = require('crypto');
        const token = crypto.randomBytes(20).toString('hex');
        
        
        const expires = new Date(Date.now() + 3600000); 
        
        
        await db.query(
            'UPDATE usuarios SET reset_password_token = ?, reset_password_expires = ? WHERE id = ?',
            [token, expires, usuario.id]
        );
        
  
        const resetLink = `http://seu-frontend/reset-password?token=${token}`;
        console.log(`Link de redefinição de senha para ${email}: ${resetLink}`);
        
        res.status(200).json({ message: 'Link de redefinição enviado com sucesso.' });
        
    } catch (error) {
        console.error('Erro ao solicitar redefinição de senha:', error);
        res.status(500).json({ message: 'Erro no servidor.' });
    }
});

app.post('/reset-password', async (req, res) => {
    const { token, novaSenha } = req.body;

    if (!token || !novaSenha) {
        return res.status(400).json({ message: 'Token e nova senha são obrigatórios.' });
    }

    try {
        const [rows] = await db.query(
            'SELECT * FROM usuarios WHERE reset_password_token = ? AND reset_password_expires > NOW()',
            [token]
        );

        if (rows.length === 0) {
            return res.status(400).json({ message: 'Token inválido ou expirado.' });
        }

        const usuario = rows[0];
        
        // Criptografa a nova senha antes de salvar
        const hashedPassword = await bcrypt.hash(novaSenha, 10);
        
        // Atualiza a senha e limpa os campos de token no banco de dados
        await db.query(
            'UPDATE usuarios SET senha = ?, reset_password_token = NULL, reset_password_expires = NULL WHERE id = ?',
            [hashedPassword, usuario.id]
        );
        
        res.status(200).json({ message: 'Senha redefinida com sucesso!' });
        
    } catch (error) {
        console.error('Erro ao redefinir senha:', error);
        res.status(500).json({ message: 'Erro no servidor.' });
    }
});

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});