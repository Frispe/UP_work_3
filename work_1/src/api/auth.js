const API_URL = 'http://localhost:3001/api/auth';

export async function loginUser(email, password) {
    const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
        throw new Error('Ошибка авторизации');
    }
    
    return await response.json();
}

